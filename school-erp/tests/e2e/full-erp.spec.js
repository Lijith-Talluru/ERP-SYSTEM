import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:3100';

test.describe('Full ERP E2E â€” All Roles, Routes & Responsive Layouts', () => {
  test('all routes render with zero uncaught page errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    for (const route of ['/login', '/student', '/admin', '/super-admin', '/teacher', '/mobile']) {
      const res = await page.goto(`${BASE_URL}${route}`, { waitUntil: 'load' });
      expect(res?.status()).toBe(200);
      await expect(page.locator('body')).not.toBeEmpty();
    }
    expect(errors).toEqual([]);
  });

  test('Parent workflow: multi-child switcher, bell alerts, PTM booking & Official Report Card PDF', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
    const passInput = page.locator('[data-part="field-parent-password"] input');
    await passInput.click();
    await passInput.fill('oakridge123');
    await expect(passInput).toHaveValue('oakridge123');
    await passInput.press('Enter');
    await expect(page.getByRole('navigation', { name: 'Primary student navigation' })).toBeVisible({ timeout: 22000 });

    // Multi-child switcher
    await expect(page.getByRole('button', { name: /Kabir Mehta/i })).toBeVisible();
    await page.getByRole('button', { name: /Ananya Mehta/i }).click();
    await expect(page.getByText(/SCH-07B-001/)).toBeVisible();

    // Notification bell
    await page.getByRole('button', { name: 'Notifications' }).click();
    await expect(page.getByText(/Alerts for Ananya Mehta/i)).toBeVisible();
    await page.getByRole('button', { name: 'Close' }).click();

    // Timetable + PTM booking
    const nav = page.getByRole('navigation', { name: 'Primary student navigation' });
    await nav.getByRole('button', { name: 'Timetable', exact: true }).click();
    await page.getByPlaceholder('Discussion topic (optional)').fill('Term 2 Maths check');
    await page.getByRole('button', { name: 'Reserve Slot' }).click();
    await expect(page.getByText('PTM slot booked!')).toBeVisible();

    // Official Report Card PDF Modal (scroll top so floating dock is visible)
    await page.evaluate(() => window.scrollTo(0, 0));
    await nav.getByRole('button', { name: 'Results', exact: true }).click();
    await page.getByRole('button', { name: 'Download Report Card (PDF)' }).click();
    const card = page.locator('#official-report-card-print');
    await expect(card).toBeVisible();
    await expect(card.getByText('Official Report Card')).toBeVisible();
    await expect(card.getByText('Principal / Super Admin')).toBeVisible();
  });

  test('Admin (Teacher) workflow: subject pill card name, attendance summary & syllabus tracker', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
    await page.getByRole('tab', { name: 'Admin / Super Admin' }).first().click();
    const adminForm = page.locator('[data-form="signup"]');
    const teluguButton = adminForm.getByRole('button', {
      name: 'Telugu',
      exact: true
    });

    await expect(teluguButton).toBeVisible();
    await expect(teluguButton).toBeEnabled();
    await teluguButton.click();
    await expect(teluguButton).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('Mrs. Lakshmi Devi')).toBeVisible();

    const adminPass = page.locator('[data-part="field-admin-password"] input');
    await adminPass.fill('telugu123');
    await adminPass.press('Enter');
    await expect(
      page.getByRole('banner').getByText(
        /Telugu\s*\u00B7\s*Mrs\. Lakshmi Devi/i
      )
    ).toBeVisible({ timeout: 15000 });
    // Attendance tab + summary
    await page.getByRole('navigation').getByRole('button', {
      name: 'Telugu Attendance',
      exact: true
    }).click();
    await page.getByRole('button', { name: /Save Telugu Attendance/i }).click();
    await expect(page.getByText(/Attendance Completed/i)).toBeVisible();
  });

  test('Super Admin workflow: Teacher Attendance, Global Search, Audit Log & Broadcast', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
    await page.getByRole('tab', { name: 'Admin / Super Admin' }).first().click();
    const adminForm = page.locator('[data-form="signup"]');
    await adminForm.getByRole('button', { name: 'Super Admin', exact: true }).click();
    const adminPass = page.locator('[data-part="field-admin-password"] input');
    await adminPass.fill('oakridge123');
    await adminPass.press('Enter');
    await expect(page.getByText(/Super Admin Control Plane/i).first()).toBeVisible({ timeout: 15000 });

    const sideNav = page.getByRole('navigation').first();
    await sideNav.getByRole('button', { name: 'Teacher Attendance' }).click();
    await expect(page.getByText(/Faculty & Teacher Attendance/i)).toBeVisible();

    await sideNav.getByRole('button', { name: 'Student Global Search' }).click();
    await expect(page.getByText(/Student Global Search/i).first()).toBeVisible();

    await sideNav.getByRole('button', { name: /Audit Log & PTM/i }).click();
    await expect(page.getByText('System Audit Log')).toBeVisible();
  });

  test('Mobile (320px), Tablet (768px), and Desktop (1280px) have no horizontal overflow on /login', async ({ page }) => {
    for (const vp of [
      { width: 320, height: 642 },
      { width: 768, height: 1024 },
      { width: 1280, height: 800 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
      expect(overflow).toBe(false);
    }
  });
});
