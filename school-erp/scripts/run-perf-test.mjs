import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:3000';
const REPORT_FILE = path.resolve(process.cwd(), 'reports', 'perf-report.json');
const ROUTES = ['/login', '/student', '/admin', '/super-admin', '/mobile'];

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const metrics = [];

  for (const route of ROUTES) {
    const start = Date.now();
    await page.goto(`${BASE_URL}${route}`, { waitUntil: 'load' });
    const wallMs = Date.now() - start;

    const timing = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      const paint = performance.getEntriesByType('paint');
      const fcp = paint.find((p) => p.name === 'first-contentful-paint');
      return {
        ttfbMs: nav ? Math.round(nav.responseStart - nav.requestStart) : 0,
        domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : 0,
        loadMs: nav ? Math.round(nav.loadEventEnd) : 0,
        fcpMs: fcp ? Math.round(fcp.startTime) : 0,
        transferSizeKb: nav ? Math.round((nav.transferSize || 0) / 1024) : 0,
      };
    });

    metrics.push({ route, wallMs, ...timing });
    console.log(`[PERF] ${route} -> TTFB ${timing.ttfbMs}ms | FCP ${timing.fcpMs}ms | Load ${timing.loadMs}ms | ${timing.transferSizeKb}KB`);
  }

  await browser.close();
  fs.mkdirSync(path.dirname(REPORT_FILE), { recursive: true });
  fs.writeFileSync(REPORT_FILE, JSON.stringify({ generatedAt: new Date().toISOString(), metrics }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
