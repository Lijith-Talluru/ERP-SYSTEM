
import { test, expect } from '@playwright/test';

test.describe('Kairos Studio ERP Testing', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('http://localhost:3000/login');

        await page.getByRole('button', {
            name: 'Log in as Parent'
        }).click();

        await expect(
            page.getByRole('navigation', {
                name: 'Primary student navigation'
            })
        ).toBeVisible();
    });

    // TEST 01 - Login
    test('Parent login and dashboard', async ({ page }) => {
        await expect(
            page.getByRole('button', {
                name: 'Home',
                exact: true
            })
        ).toBeVisible();
    });

    // TEST 02 - Results
    test('Results module', async ({ page }) => {
        await page.getByRole('button', {
            name: 'Results',
            exact: true
        }).click();

        await expect(
            page.getByRole('button', {
                name: 'Download Report Card (PDF)'
            })
        ).toBeVisible();
    });

    // TEST 03 - Timetable
    test('Timetable module', async ({ page }) => {
        await page.getByRole('button', {
            name: 'Timetable',
            exact: true
        }).click();

        await expect(
            page.getByText('Mr. Vivek Sharma').first()
        ).toBeVisible();
    });

    // TEST 04 - Analytics
    test('Analytics module', async ({ page }) => {
        await page.getByRole('button', {
            name: 'Analytics',
            exact: true
        }).click();

        await expect(
            page.getByRole('button', {
                name: 'Analytics',
                exact: true
            })
        ).toBeVisible();
    });

    // TEST 05 - Leave and Information
    test('Leave and information module', async ({ page }) => {
        await page.getByRole('button', {
            name: 'Leave & Info'
        }).click();

        await expect(
            page.getByRole('heading', {
                name: 'Leave Applications'
            })
        ).toBeVisible();
    });

    // TEST 06 - Leave Application Form
    test('Leave application form', async ({ page }) => {
        await page.getByRole('button', {
            name: 'Leave & Info'
        }).click();

        await page.getByRole('button', {
            name: '+ Apply Leave',
            exact: true
        }).click();

        const reason = page.getByRole('textbox', {
            name: 'Reason'
        });

        await expect(reason).toBeVisible();
        await reason.fill('Automated testing - health issue');

        await expect(reason).toHaveValue(
            'Automated testing - health issue'
        );
    });

    // TEST 07 - Raise Concern
    test('Raise concern form', async ({ page }) => {
        await page.getByRole('button', {
            name: 'Leave & Info'
        }).click();

        await page.getByRole('button', {
            name: 'Raise Concern',
            exact: true
        }).click();

        await expect(
            page.getByRole('textbox', {
                name: 'Subject'
            })
        ).toBeVisible();

        await page.getByRole('combobox', {
            name: 'Category'
        }).selectOption({ label: 'Attendance' });

        await page.getByRole('textbox', {
            name: 'Subject'
        }).fill('Automated test concern');

        await page.getByRole('textbox', {
            name: 'Details'
        }).fill('Testing ERP concern functionality.');

        await page.getByRole('button', {
            name: 'Cancel',
            exact: true
        }).click();

        await expect(
            page.getByRole('textbox', {
                name: 'Subject'
            })
        ).toBeHidden();
    });

    // TEST 08 - Notifications
    test('Notifications module', async ({ page }) => {
        await page.getByRole('button', {
            name: 'Notifications',
            exact: true
        }).click();

        await expect(
            page.getByText('Term Results Published')
        ).toBeVisible();
    });

    // TEST 09 - Student ID
    test('Student ID and attendance pass', async ({ page }) => {
        await page.getByRole('button', {
            name: 'Open Student ID Pass and Attendance Log'
        }).click();

        await expect(
            page.getByRole('button', {
                name: 'Details',
                exact: true
            })
        ).toBeVisible();
    });

    // TEST 10 - Logout
    test('Logout functionality', async ({ page }) => {
        await page.getByRole('link', {
            name: 'Sign out'
        }).click();

        await expect(page).toHaveURL(/\/login\/?$/);
    });

});
