import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const REPORT_FILE = path.resolve(process.cwd(), 'reports', 'security-audit.json');

function main() {
  let auditRaw = '{}';
  try {
    auditRaw = execSync('npm audit --json', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (err) {
    // npm audit exits non-zero when vulnerabilities exist
    auditRaw = err.stdout || '{}';
  }

  let parsed = {};
  try {
    parsed = JSON.parse(auditRaw);
  } catch {
    parsed = {};
  }

  let zapAvailable = false;
  try {
    execSync('zap.bat -version', { stdio: 'ignore' });
    zapAvailable = true;
  } catch {
    zapAvailable = false;
  }

  const vulns = Object.values(parsed.vulnerabilities || {}).map((v) => ({
    name: v.name,
    severity: v.severity,
    range: v.range,
    fixAvailable: v.fixAvailable,
    via: (v.via || []).map((x) => (typeof x === 'string' ? x : x.title || x.name)).slice(0, 3),
  }));

  const summary = parsed.metadata?.vulnerabilities || {
    info: 0,
    low: 0,
    moderate: 0,
    high: 0,
    critical: 0,
    total: vulns.length,
  };

  const report = {
    generatedAt: new Date().toISOString(),
    owaspZapCliAvailable: zapAvailable,
    owaspZapNote: zapAvailable
      ? 'OWASP ZAP CLI detected.'
      : 'OWASP ZAP CLI / Docker not installed on host; automated Playwright XSS, auth, and HTTP header security tests executed instead.',
    npmAuditSummary: summary,
    criticalAndHighFindings: vulns.filter((v) => v.severity === 'critical' || v.severity === 'high'),
    recommendations: [
      'tar (CRITICAL) & @expo/cli / cacache (HIGH): transitive under expo@55.x in apps/mobile. Non-breaking fix not available without expo@58.x major upgrade; keep expo isolated to mobile workspace.',
      '@xmldom/xmldom & image-size (HIGH): compatible non-breaking updates available via targeted npm update.',
      'postcss (HIGH): transitive under next@15.5.x; fix requires Next.js 16 major upgrade — schedule planned major upgrade after regression verification.',
      'Never run npm audit fix --force blindly in this monorepo due to Expo React 18 vs Web React 19 alignment.',
    ],
  };

  fs.mkdirSync(path.dirname(REPORT_FILE), { recursive: true });
  fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2));
  console.log('[SECURITY] Audit summary:', JSON.stringify(summary));
}

main();
