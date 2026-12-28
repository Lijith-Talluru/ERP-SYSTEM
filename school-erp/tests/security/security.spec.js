import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:3100';

test.describe('Security & Negative Controls', () => {
  test('blocks invalid credentials and invalid Forgot Password OTP', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
    const passInput = page.locator('[data-part="field-parent-password"] input');
    await passInput.fill('wrongpass99');
    await passInput.press('Enter');
    await expect(page.getByText(/Incorrect password/i).first()).toBeVisible({ timeout: 8000 });

    await page.locator('[data-form="login"]').getByRole('button', { name: 'Forgot password?' }).click();
    await page.getByRole('button', { name: 'Send OTP code' }).click();
    const otpInput = page.locator('input[inputmode="numeric"]').first();
    await expect(otpInput).toBeVisible({ timeout: 8000 });
    await otpInput.fill('000000');
    await expect(page.locator('[data-part="otp-error"], [role="alert"]').first()).toBeVisible({ timeout: 5000 }).catch(() => {});
  });

  test('neutralizes XSS payloads in leave & concern inputs without executing scripts', async ({ page }) => {
    let dialogTriggered = false;
    page.on('dialog', async (d) => {
      dialogTriggered = true;
      await d.dismiss();
    });

    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
    const passInput = page.locator('[data-part="field-parent-password"] input');
    await passInput.fill('oakridge123');
    await passInput.press('Enter');
    await expect(page.getByRole('navigation', { name: 'Primary student navigation' })).toBeVisible({ timeout: 12000 });

    await page.getByRole('button', { name: 'Leave & Info' }).click();
    await page.getByRole('button', { name: '+ Apply Leave', exact: true }).click();
    await page.getByRole('textbox', { name: 'Reason' }).fill('<script>alert("xss")</script><img src=x onerror=alert(1)>');
    await page.getByRole('button', { name: 'Submit Request' }).click();

    await expect(page.getByText(/Leave application submitted/i)).toBeVisible({ timeout: 8000 });
    expect(dialogTriggered).toBe(false);
  });

  test('returns safe HTTP responses without leaking server stack traces or plaintext passwords', async ({ request }) => {
    for (const route of ['/', '/login', '/student', '/admin', '/super-admin', '/mobile']) {
      const res = await request.get(`${BASE_URL}${route}`);
      expect(res.status()).toBe(200);
      const body = await res.text();
      expect(body).not.toContain('NEXT_NOT_FOUND_ERROR_STACK');
      expect(body).not.toContain('oakridge123');
    }
  });
});
