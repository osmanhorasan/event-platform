import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
  test('should have working navbar links', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('nav')).toBeVisible();
    await expect(page.locator('a[href="/events"]')).toBeVisible();
  });

  test('should navigate to events page', async ({ page }) => {
    await page.goto('/');
    await page.click('a[href="/events"]');
    await expect(page).toHaveURL(/\/events/);
  });

  test('should show footer with legal links', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('footer')).toBeVisible();
    await expect(page.locator('a[href="/privacy"]')).toBeVisible();
    await expect(page.locator('a[href="/terms"]')).toBeVisible();
  });

  test('should navigate to privacy page', async ({ page }) => {
    await page.goto('/privacy');
    await expect(page.locator('h1')).toContainText('Gizlilik Politikasi');
  });

  test('should navigate to terms page', async ({ page }) => {
    await page.goto('/terms');
    await expect(page.locator('h1')).toContainText('Kullanim Sartlari');
  });

  test('should have breadcrumb on events page', async ({ page }) => {
    await page.goto('/events');
    await expect(page.locator('nav[aria-label="Breadcrumb"]')).toBeVisible();
  });

  test('should have skip-to-content link', async ({ page }) => {
    await page.goto('/');
    const skipLink = page.locator('a[href="#main-content"]');
    await expect(skipLink).toBeHidden();
    await skipLink.focus();
    await expect(skipLink).toBeVisible();
  });

  test('should be responsive - mobile menu toggle', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    const menuButton = page.locator('button[aria-label="Menuyu ac"]');
    await expect(menuButton).toBeVisible();
    await menuButton.click();
    await expect(page.locator('button[aria-label="Menuyu kapat"]')).toBeVisible();
  });
});
