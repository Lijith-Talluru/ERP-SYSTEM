import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const REPORT_FILE = path.resolve(process.cwd(), 'reports', 'a11y-report.json');

test.describe('Accessibility Audit (axe-core)', () => {
  test('audits /login, /student, /admin, /super-admin, /mobile for WCAG violations', async ({ page }) => {
    const summary = [];
    for (const route of ['/login', '/student', '/admin', '/super-admin', '/mobile']) {
      await page.goto(`${BASE_URL}${route}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(400);
      const results = await new AxeBuilder({ page }).analyze();
      const byImpact = { critical: 0, serious: 0, moderate: 0, minor: 0 };
      for (const v of results.violations) {
        if (v.impact && byImpact[v.impact] !== undefined) byImpact[v.impact] += 1;
      }
      summary.push({
        route,
        violationsCount: results.violations.length,
        byImpact,
        violations: results.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          description: v.description,
          nodesCount: v.nodes.length,
        })),
      });
    }

    fs.mkdirSync(path.dirname(REPORT_FILE), { recursive: true });
    fs.writeFileSync(REPORT_FILE, JSON.stringify({ generatedAt: new Date().toISOString(), routes: summary }, null, 2));

    const totalCritical = summary.reduce((s, r) => s + r.byImpact.critical, 0);
    expect(totalCritical).toBe(0);
  });
});
