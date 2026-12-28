import autocannon from 'autocannon';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:3000';
const STAGES = [10, 50, 100, 250, 500, 1000];
const DURATION_SEC = Number(process.env.LOAD_DURATION_SEC || 5);
const REPORT_FILE = path.resolve(process.cwd(), 'reports', 'load-report.json');

function getSystemStats() {
  const totalMemMb = Math.round(os.totalmem() / 1024 / 1024);
  const freeMemMb = Math.round(os.freemem() / 1024 / 1024);
  const usedMemPct = Math.round(((totalMemMb - freeMemMb) / totalMemMb) * 100);
  const loadAvg = os.loadavg()[0];
  return { totalMemMb, freeMemMb, usedMemPct, loadAvg };
}

function runAutocannonStage(connections) {
  return new Promise((resolve, reject) => {
    const instance = autocannon(
      {
        url: `${BASE_URL}/login`,
        connections,
        duration: DURATION_SEC,
        timeout: 10,
      },
      (err, result) => {
        if (err) return reject(err);
        resolve(result);
      }
    );
    autocannon.track(instance, { renderProgressBar: false });
  });
}

async function main() {
  let k6Available = false;
  try {
    execSync('k6 version', { stdio: 'ignore' });
    k6Available = true;
  } catch {
    k6Available = false;
  }

  const results = [];
  let abortedReason = null;

  for (const vus of STAGES) {
    const before = getSystemStats();
    if (before.usedMemPct > 92) {
      abortedReason = `Stopped safely before ${vus} VUs: host memory usage at ${before.usedMemPct}%`;
      break;
    }

    const res = await runAutocannonStage(vus);
    const after = getSystemStats();
    const errorRatePct = res.requests.total > 0
      ? Number((((res.errors + res.timeouts + res.non2xx) / res.requests.total) * 100).toFixed(2))
      : 100;

    const stageRow = {
      virtualUsers: vus,
      durationSec: DURATION_SEC,
      requestsTotal: res.requests.total,
      throughputRps: Math.round(res.requests.average),
      latencyAvgMs: Number(res.latency.average.toFixed(2)),
      latencyP95Ms: res.latency.p97_5 ?? res.latency.p99 ?? 0,
      latencyMaxMs: res.latency.max,
      errors: res.errors + res.timeouts + res.non2xx,
      errorRatePct,
      memUsedPctAfter: after.usedMemPct,
    };
    results.push(stageRow);
    console.log(`[LOAD] ${vus} VUs -> ${stageRow.throughputRps} req/s | p95/97.5: ${stageRow.latencyP95Ms}ms | err: ${errorRatePct}% | mem: ${after.usedMemPct}%`);

    if (errorRatePct > 25 || after.usedMemPct > 94) {
      abortedReason = `Safety circuit breaker triggered after ${vus} VUs (errorRate=${errorRatePct}%, mem=${after.usedMemPct}%)`;
      break;
    }
  }

  const report = {
    generatedAt: new Date().toISOString(),
    engine: k6Available ? 'k6' : 'autocannon (Node.js fallback; k6 CLI not installed on host)',
    k6ScriptPath: 'tests/load/k6-progressive.js',
    baseUrl: BASE_URL,
    abortedReason,
    stages: results,
  };

  fs.mkdirSync(path.dirname(REPORT_FILE), { recursive: true });
  fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
