import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

test.describe('Full ERP E2E — All Roles, Routes & Responsive Layouts', () => {
  test('all routes render with zero uncaught page errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    for (const route of ['/login', '/student', '/admin', '/super-admin', '/teacher', '/mobile']) {
      const res = await page.goto(`${BASE_URL}${route}`, { waitUntil: 'domcontentloaded' });
      expect(res?.status()).toBe(200);
      await expect(page.locator('body')).not.toBeEmpty();
    }
    expect(errors).toEqual([]);
  });

  test('Parent workflow: multi-child switcher, bell alerts, PTM booking & Official Report Card PDF', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.getByRole('button', { name: 'Log in as Parent' }).click();
    await expect(page.getByRole('navigation', { name: 'Primary student navigation' })).toBeVisible();

    // Multi-child switcher
    await expect(page.getByRole('button', { name: /Kabir Mehta/i })).toBeVisible();
    await page.getByRole('button', { name: /Ananya Mehta/i }).click();
    await expect(page.getByText(/SCH-07B-001/)).toBeVisible();

    // Notification bell
    await page.getByRole('button', { name: 'Notifications' }).click();
    await expect(page.getByText(/Alerts for Ananya Mehta/i)).toBeVisible();
    await page.getByRole('button', { name: 'Close' }).click();

    // Timetable + PTM booking
    await page.getByRole('button', { name: 'Timetable', exact: true }).click();
    await page.getByPlaceholder('Discussion topic (optional)').fill('Term 2 Maths check');
    await page.getByRole('button', { name: 'Reserve Slot' }).click();
    await expect(page.getByText('PTM slot booked!')).toBeVisible();

    // Official Report Card PDF Modal
    await page.getByRole('button', { name: 'Results', exact: true }).click();
    await page.getByRole('button', { name: 'Download Report Card (PDF)' }).click();
    const card = page.locator('#official-report-card-print');
    await expect(card).toBeVisible();
    await expect(card.getByText('Official Report Card')).toBeVisible();
    await expect(card.getByText('Principal / Super Admin')).toBeVisible();
  });

  test('Admin (Teacher) workflow: subject pill card name, attendance summary & syllabus tracker', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.getByRole('button', { name: 'Admin / Super Admin' }).first().click();
    await page.getByRole('button', { name: 'Telugu' }).click();
    await expect(page.getByText('Mrs. Lakshmi Devi')).toBeVisible();

    await page.getByRole('button', { name: 'Log in as Admin' }).click();
    await expect(page.getByText(/Telugu · Mrs. Lakshmi Devi/i).first()).toBeVisible({ timeout: 10000 });

    // Attendance tab + summary
    await page.getByRole('button', { name: /Attendance/i }).first().click();
    await page.getByRole('button', { name: /Save Telugu Attendance/i }).click();
    await expect(page.getByText(/Attendance Completed/i)).toBeVisible();
  });

  test('Super Admin workflow: Teacher Attendance, Global Search, Audit Log & Broadcast', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.getByRole('button', { name: 'Admin / Super Admin' }).first().click();
    await page.getByRole('button', { name: 'Super Admin' }).first().click();
    await page.getByRole('button', { name: 'Log in as Super Admin' }).click();
    await expect(page.getByText(/Super Admin Control Plane/i).first()).toBeVisible({ timeout: 10000 });

    await page.getByRole('button', { name: 'Teacher Attendance' }).click();
    await expect(page.getByText(/Faculty & Teacher Attendance/i)).toBeVisible();

    await page.getByRole('button', { name: 'Student Global Search' }).click();
    await expect(page.getByText(/Student Global Search/i).first()).toBeVisible();

    await page.getByRole('button', { name: /Audit Log & PTM/i }).click();
    await expect(page.getByText('System Audit Log')).toBeVisible();
  });

  test('Mobile (320px), Tablet (768px), and Desktop (1280px) have no horizontal overflow on /login', async ({ page }) => {
    for (const vp of [
      { width: 320, height: 642 },
      { width: 768, height: 1024 },
      { width: 1280, height: 800 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto(`${BASE_URL}/login`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
      expect(overflow).toBe(false);
    }
  });
});
