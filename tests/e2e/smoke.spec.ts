import { expect, test } from '@playwright/test';

test('gra startuje: scena Phasera i pasek interfejsu', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('/');
  await expect(page.locator('#game canvas')).toBeVisible();
  await expect(page.getByTestId('ui-bar')).toBeVisible();
  await page.waitForFunction(() => (window as any).__game?.scene?.isActive('Boot'));

  await page.getByRole('button', { name: 'EN' }).click();
  await expect(page.getByTestId('ui-bar')).toContainText('Stage 0');
  await page.getByRole('button', { name: 'PL' }).click();
  await expect(page.getByTestId('ui-bar')).toContainText('Etap 0');

  expect(errors).toEqual([]);
});
