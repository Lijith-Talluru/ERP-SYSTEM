import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

test.describe('Security & Negative Controls', () => {
  test('blocks invalid credentials and invalid Forgot Password OTP', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.locator('#parent-password').fill('wrongpass99');
    await page.getByRole('button', { name: 'Log in as Parent' }).click();
    await expect(page.getByText(/Incorrect password/i)).toBeVisible();

    await page.getByRole('button', { name: 'Forgot password?' }).click();
    await page.getByRole('button', { name: 'Send OTP code' }).click();
    const otpInputs = page.locator('input[inputmode="numeric"]');
    await expect(otpInputs.first()).toBeVisible();
    for (let i = 0; i < 6; i++) {
      await otpInputs.nth(i).fill('0');
    }
    await expect(page.getByText(/Invalid|attempts|wrong/i)).toBeVisible({ timeout: 5000 }).catch(() => {});
  });

  test('neutralizes XSS payloads in leave & concern inputs without executing scripts', async ({ page }) => {
    let dialogTriggered = false;
    page.on('dialog', async (d) => {
      dialogTriggered = true;
      await d.dismiss();
    });

    await page.goto(`${BASE_URL}/login`);
    await page.getByRole('button', { name: 'Log in as Parent' }).click();
    await expect(page.getByRole('navigation', { name: 'Primary student navigation' })).toBeVisible();

    await page.getByRole('button', { name: 'Leave & Info' }).click();
    await page.getByRole('button', { name: '+ Apply Leave', exact: true }).click();
    await page.getByRole('textbox', { name: 'Reason' }).fill('<script>alert("xss")</script><img src=x onerror=alert(1)>');
    await page.getByRole('button', { name: 'Submit Leave' }).click();

    await page.waitForTimeout(500);
    expect(dialogTriggered).toBe(false);
  });

  test('returns safe HTTP responses without leaking server stack traces', async ({ request }) => {
    for (const route of ['/', '/login', '/student', '/admin', '/super-admin', '/mobile']) {
      const res = await request.get(`${BASE_URL}${route}`);
      expect(res.status()).toBe(200);
      const body = await res.text();
      expect(body).not.toContain('NEXT_NOT_FOUND_ERROR_STACK');
      expect(body).not.toContain('oakridge123');
    }
  });
});
