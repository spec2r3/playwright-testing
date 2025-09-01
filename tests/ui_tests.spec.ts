import { test, expect, Page } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

const { BASE_URL, STANDARD_USER, LOCKED_OUT_USER, USER_PASSWORD } = process.env;

async function login(page: Page, username: string, password: string): Promise<void> {
    await page.getByPlaceholder('Username').fill(username);
    await page.getByPlaceholder('Password').fill(password);
    await page.locator('#login-button').click();
}

test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL!);
});

test('Standard User - Successful login', async ({ page }) => {
    await login(page, STANDARD_USER!, USER_PASSWORD!);
    await expect(page).toHaveTitle('Swag Labs');
    await expect(page).toHaveURL(`${BASE_URL}inventory.html`);
});

test('Locked Out User - Failed login', async ({ page }) => {
    await login(page, LOCKED_OUT_USER!, USER_PASSWORD!);
    const errorMessageLocator = page.locator('#login_button_container > div > form > div.error-message-container.error');
    await expect(errorMessageLocator).toBeVisible();
    await expect(errorMessageLocator).toHaveText('Epic sadface: Sorry, this user has been locked out.');
});
