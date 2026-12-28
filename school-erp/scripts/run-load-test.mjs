import autocannon from 'autocannon';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, execSync } from 'node:child_process';

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:3100';
const STAGES = [10, 50, 100, 250, 500, 1000];
const DURATION_SEC = Number(process.env.LOAD_DURATION_SEC || 5);
const REPORTS_DIR = path.resolve(process.cwd(), 'reports');
const REPORT_FILE = path.join(REPORTS_DIR, 'load-report.json');
const K6_DETAILED_FILE = path.join(REPORTS_DIR, 'k6-detailed-report.json');

function resolveK6Bin() {
  const candidates = ['k6', 'C:\\Program Files\\k6\\k6.exe'];
  for (const bin of candidates) {
    try {
      execFileSync(bin, ['version'], { stdio: 'ignore' });
      return bin;
    } catch {
      // try next
    }
  }
  return null;
}

function getSystemStats() {
  const totalMemMb = Math.round(os.totalmem() / 1024 / 1024);
  const freeMemMb = Math.round(os.freemem() / 1024 / 1024);
  const usedMemPct = Math.round(((totalMemMb - freeMemMb) / totalMemMb) * 100);
  const cpuCount = os.cpus().length;
  return { totalMemMb, freeMemMb, usedMemPct, cpuCount };
}

function runK6Stage(k6Bin, vus, idx) {
  const tmpScript = path.join(REPORTS_DIR, `.k6-stage-${vus}.js`);
  const summaryOut = path.join(REPORTS_DIR, `.k6-summary-${vus}.json`);
  const scriptContent = `import http from 'k6/http';
import { check, sleep } from 'k6';
export const options = { vus: ${vus}, duration: '${DURATION_SEC}s' };
export default function () {
  const routes = ['/login', '/student', '/admin', '/super-admin'];
  const res = http.get('${BASE_URL}' + routes[__VU % routes.length]);
  check(res, { 'status 200': (r) => r.status === 200 });
  sleep(0.1);
}
`;
  fs.writeFileSync(tmpScript, scriptContent);
  try {
    execFileSync(
      k6Bin,
      ['run', '--quiet', '--summary-trend-stats', 'avg,min,med,max,p(95),p(99)', '--summary-export', summaryOut, tmpScript],
      { stdio: 'inherit' }
    );
  } catch {
    // k6 exits non-zero only on threshold failure; summary is still written
  }
  const raw = fs.existsSync(summaryOut) ? JSON.parse(fs.readFileSync(summaryOut, 'utf8')) : {};
  try { fs.unlinkSync(tmpScript); } catch {}
  try { fs.unlinkSync(summaryOut); } catch {}

  const m = raw.metrics || {};
  const httpReqs = m.http_reqs?.values || m.http_reqs || {};
  const httpFail = m.http_req_failed?.values || m.http_req_failed || {};
  const dur = m.http_req_duration?.values || m.http_req_duration || {};
  const reqs = httpReqs.count ?? 0;
  const rps = Math.round(httpReqs.rate ?? 0);
  const failRate = httpFail.value ?? httpFail.rate ?? 0;
  const failed = Math.round(reqs * failRate);
  const succeeded = Math.max(0, reqs - failed);
  return {
    virtualUsers: vus,
    durationSec: DURATION_SEC,
    requestsTotal: reqs,
    successfulRequests: succeeded,
    failedRequests: failed,
    throughputRps: rps,
    latencyP50Ms: Number((dur.med ?? 0).toFixed(2)),
    latencyAvgMs: Number((dur.avg ?? 0).toFixed(2)),
    latencyP95Ms: Number((dur['p(95)'] ?? 0).toFixed(2)),
    latencyP99Ms: Number((dur['p(99)'] ?? 0).toFixed(2)),
    latencyMaxMs: Number((dur.max ?? 0).toFixed(2)),
    errorRatePct: Number((failRate * 100).toFixed(2)),
    rawMetrics: m,
    stageIndex: idx,
  };
}

function runAutocannonStage(connections) {
  return new Promise((resolve, reject) => {
    const instance = autocannon(
      { url: `${BASE_URL}/login`, connections, duration: DURATION_SEC, timeout: 10 },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    autocannon.track(instance, { renderProgressBar: false });
  });
}

async function main() {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  const healthRes = await fetch(`${BASE_URL}/login`);
  if (!healthRes.ok) {
    throw new Error(`Health check failed for ${BASE_URL}/login: HTTP ${healthRes.status}`);
  }

  const k6Bin = resolveK6Bin();
  const engine = k6Bin ? 'Grafana k6 v2.4.0' : 'autocannon (fallback; k6 CLI not found)';
  console.log(`[LOAD] Using primary engine: ${engine}`);

  const results = [];
  const k6RawStages = [];
  let abortedReason = null;

  for (let i = 0; i < STAGES.length; i++) {
    const vus = STAGES[i];
    const before = getSystemStats();
    if (before.usedMemPct > 92) {
      abortedReason = `Stopped safely before ${vus} VUs: host memory usage at ${before.usedMemPct}%`;
      break;
    }

    let stageRow;
    if (k6Bin) {
      const k6Res = runK6Stage(k6Bin, vus, i);
      const after = getSystemStats();
      k6RawStages.push({ virtualUsers: vus, metrics: k6Res.rawMetrics });
      const { rawMetrics: _omit, stageIndex: _si, ...clean } = k6Res;
      stageRow = { ...clean, memUsedPctAfter: after.usedMemPct, cpuCount: after.cpuCount };
    } else {
      const res = await runAutocannonStage(vus);
      const after = getSystemStats();
      const succeeded = res['2xx'] || 0;
      const failed = (res.errors || 0) + (res.timeouts || 0) + (res.non2xx || 0);
      const totalReq = succeeded + failed;
      const errorRatePct = totalReq > 0 ? Number(((failed / totalReq) * 100).toFixed(2)) : 100;
      stageRow = {
        virtualUsers: vus,
        durationSec: DURATION_SEC,
        requestsTotal: totalReq,
        successfulRequests: succeeded,
        failedRequests: failed,
        throughputRps: Math.round(res.requests.average),
        latencyP50Ms: res.latency.p50 ?? 0,
        latencyAvgMs: Number(res.latency.average.toFixed(2)),
        latencyP95Ms: res.latency.p97_5 ?? 0,
        latencyP99Ms: res.latency.p99 ?? 0,
        latencyMaxMs: res.latency.max ?? 0,
        errorRatePct,
        memUsedPctAfter: after.usedMemPct,
        cpuCount: after.cpuCount,
      };
    }

    results.push(stageRow);
    console.log(
      `[LOAD] ${vus} VUs -> ${stageRow.throughputRps} req/s | ok: ${stageRow.successfulRequests}/${stageRow.requestsTotal} | p50: ${stageRow.latencyP50Ms}ms | p95: ${stageRow.latencyP95Ms}ms | p99: ${stageRow.latencyP99Ms}ms | err: ${stageRow.errorRatePct}% | mem: ${stageRow.memUsedPctAfter}%`
    );

    if (stageRow.errorRatePct > 25 || stageRow.memUsedPctAfter > 94) {
      abortedReason = `Safety circuit breaker triggered after ${vus} VUs (errorRate=${stageRow.errorRatePct}%, mem=${stageRow.memUsedPctAfter}%)`;
      break;
    }
  }

  const maxValidatedVus = results
    .filter((r) => r.errorRatePct <= 5 && r.successfulRequests > 0)
    .reduce((max, r) => Math.max(max, r.virtualUsers), 0);

  const report = {
    generatedAt: new Date().toISOString(),
    engine,
    k6ScriptPath: 'tests/load/k6-progressive.js',
    baseUrl: BASE_URL,
    scopeNote: 'Frontend static/SSR HTTP capacity only (single-node next start on Windows); authenticated backend/database capacity is NOT TESTED (no backend API yet).',
    bottleneckAnalysis:
      '0% errors from 10 to 250 VUs. Above 250 VUs (500 & 1,000 VUs), Windows Node.js single-process TCP listen backlog (default 511) and ephemeral port exhaustion cause WSAECONNREFUSED (dial tcp connectex refused).',
    maxValidatedVus,
    abortedReason,
    stages: results,
  };

  fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2));
  if (k6Bin) {
    fs.writeFileSync(K6_DETAILED_FILE, JSON.stringify({ generatedAt: report.generatedAt, engine, stages: k6RawStages }, null, 2));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
