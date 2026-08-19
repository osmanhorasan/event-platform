import { test, expect } from '@playwright/test';

test.describe('Accessibility', () => {
  test('login page should have proper form labels', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('label')).toHaveCount(2);
    await expect(page.locator('input[type="email"]')).toHaveAttribute('required');
    await expect(page.locator('input[type="password"]')).toHaveAttribute('required');
  });

  test('register page should have terms checkbox', async ({ page }) => {
    await page.goto('/register');
    const checkbox = page.locator('input[type="checkbox"]');
    await expect(checkbox).toBeVisible();
    await expect(checkbox).not.toBeChecked();
  });

  test('events page should have search input with label', async ({ page }) => {
    await page.goto('/events');
    await expect(page.locator('#event-search')).toBeVisible();
    await expect(page.locator('#event-search')).toHaveAttribute('aria-label', 'Etkinlik ara');
  });

  test('events page should have category filter group', async ({ page }) => {
    await page.goto('/events');
    await expect(page.locator('[role="group"][aria-label="Kategori filtresi"]')).toBeVisible();
  });

  test('event cards should have alt text on images', async ({ page }) => {
    await page.goto('/events');
    const images = page.locator('.grid img');
    const count = await images.count();
    for (let i = 0; i < count; i++) {
      await expect(images.nth(i)).toHaveAttribute('alt');
    }
  });
});
