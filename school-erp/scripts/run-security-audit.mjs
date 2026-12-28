import { execSync, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:3100';
const REPORTS_DIR = path.resolve(process.cwd(), 'reports');
const REPORT_FILE = path.join(REPORTS_DIR, 'security-audit.json');
const ZAP_HTML = path.join(REPORTS_DIR, 'zap-report.html');
const ZAP_JSON = path.join(REPORTS_DIR, 'zap-report.json');
const ZAP_DIR = 'C:\\Program Files\\ZAP\\Zed Attack Proxy';
const ZAP_BAT = path.join(ZAP_DIR, 'zap.bat');

const SCAN_ROUTES = ['/login', '/student', '/admin', '/super-admin', '/mobile'];

function parseZapAlerts(html) {
  const alerts = [];
  const rowRegex = /<tr[^>]*>\s*<td[^>]*class="risk-(\d)"[^>]*>([^<]+)<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<td[^>]*>(\d+)<\/td>/gi;
  let match;
  while ((match = rowRegex.exec(html)) !== null) {
    alerts.push({
      risk: match[2].trim(),
      name: match[3].replace(/<[^>]+>/g, '').trim(),
      instances: Number(match[4]),
    });
  }
  return alerts;
}

function runZapQuickScan() {
  if (!fs.existsSync(ZAP_BAT)) {
    return { executed: false, reason: 'OWASP ZAP executable not found at ' + ZAP_BAT };
  }
  try {
    execSync(`node -e "fetch('${BASE_URL}/login').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"`, {
      stdio: 'ignore',
    });
  } catch {
    return { executed: false, reason: `Target ${BASE_URL} not reachable for ZAP quick scan` };
  }

  console.log(`[ZAP] Running OWASP ZAP 2.17.1 quick scan across ${SCAN_ROUTES.join(', ')}...`);
  const routeResults = [];
  for (const route of SCAN_ROUTES) {
    const outFile = route === '/login' ? ZAP_HTML : path.join(REPORTS_DIR, `zap-${route.replace(/\//g, '') || 'root'}.html`);
    try {
      execFileSync(
        'java',
        ['-Xmx512m', '-jar', 'zap-2.17.1.jar', '-cmd', '-silent', '-quickurl', `${BASE_URL}${route}`, '-quickout', outFile],
        { cwd: ZAP_DIR, stdio: 'pipe', timeout: 90000 }
      );
    } catch (err) {
      console.warn(`[ZAP] ${route} exited with warning:`, err.message);
    }
    if (fs.existsSync(outFile)) {
      const alerts = parseZapAlerts(fs.readFileSync(outFile, 'utf8'));
      routeResults.push({ route, htmlReport: path.basename(outFile), alertsFound: alerts.length, alerts });
    }
  }

  if (routeResults.length === 0) {
    return { executed: false, reason: 'ZAP scan did not produce any HTML report' };
  }

  const allAlerts = routeResults.flatMap((r) => r.alerts.map((a) => ({ route: r.route, ...a })));
  const zapSummary = {
    generatedAt: new Date().toISOString(),
    routesScanned: routeResults.map((r) => r.route),
    htmlReport: 'reports/zap-report.html',
    alertsFound: allAlerts.length,
    alerts: allAlerts,
    perRoute: routeResults,
    backendSecurityNote:
      'Server-side SQLi, JWT/session-cookie tampering, and server RBAC checks are BLOCKED until a real backend API & database are implemented (currently client-side localStorage only).',
  };
  fs.writeFileSync(ZAP_JSON, JSON.stringify(zapSummary, null, 2));
  return { executed: true, summary: zapSummary };
}

function main() {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  let auditRaw = '{}';
  try {
    auditRaw = execSync('npm audit --json', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (err) {
    auditRaw = err.stdout || '{}';
  }

  let parsed = {};
  try {
    parsed = JSON.parse(auditRaw);
  } catch {
    parsed = {};
  }

  const zapResult = runZapQuickScan();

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
    owaspZapExecuted: zapResult.executed,
    owaspZapNote: zapResult.executed
      ? `OWASP ZAP 2.17.1 scan completed against ${BASE_URL}/login (${zapResult.summary.alertsFound} alert categories).`
      : zapResult.reason,
    owaspZapSummary: zapResult.summary || null,
    npmAuditSummary: summary,
    criticalAndHighFindings: vulns.filter((v) => v.severity === 'critical' || v.severity === 'high'),
    recommendations: [
      'tar (CRITICAL) & @expo/cli / cacache (HIGH): transitive under expo@55.x in apps/mobile. Non-breaking fix requires expo@58.x major upgrade.',
      'css-select & domutils (HIGH): transitive under react-native-svg; fix requires react-native-svg@10.x major upgrade.',
      'postcss (HIGH): transitive under next@15.x; fix requires Next.js 16 major upgrade.',
      'Add security headers (Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Referrer-Policy) in next.config.ts before production deployment.',
    ],
  };

  fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2));
  console.log('[SECURITY] Audit summary:', JSON.stringify(summary));
}

main();
