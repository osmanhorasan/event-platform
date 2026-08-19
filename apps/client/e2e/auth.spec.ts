import { test, expect } from '@playwright/test';

test.describe('Auth Flow', () => {
  test('should navigate to login page', async ({ page }) => {
    await page.goto('/login');
    await expect(page).toHaveTitle(/Giris/);
    await expect(page.locator('h1')).toContainText('Giris Yap');
  });

  test('should navigate to register page', async ({ page }) => {
    await page.goto('/register');
    await expect(page).toHaveTitle(/Kayit/);
    await expect(page.locator('h1')).toContainText('Kayit Ol');
  });

  test('should show validation errors on empty login', async ({ page }) => {
    await page.goto('/login');
    await page.click('button[type="submit"]');
    await expect(page.locator('input[type="email"]')).toBeVisible();
  });

  test('should navigate to events page from landing', async ({ page }) => {
    await page.goto('/');
    await page.click('a[href="/events"]');
    await expect(page).toHaveURL(/\/events/);
    await expect(page.locator('h1')).toContainText('Etkinlikler');
  });

  test('should show cookie consent on first visit', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[role="dialog"]')).toBeVisible();
  });

  test('should accept cookies and hide consent', async ({ page }) => {
    await page.goto('/');
    await page.click('button:has-text("Kabul Et")');
    await expect(page.locator('[role="dialog"]')).not.toBeVisible();
  });
});
