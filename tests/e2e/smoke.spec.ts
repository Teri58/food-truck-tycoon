import { expect, test, type Page } from '@playwright/test';

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

const cash = (page: Page) => page.evaluate(() => (window as any).__ctrl.state.cash as number);

test('gra startuje: scena, gotówka, język', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/');
  await expect(page.locator('#game canvas')).toBeVisible();
  await expect(page.getByTestId('cash')).toBeVisible();
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.getByTestId('ui-bar')).toContainText('Stage 3');
  await page.getByRole('button', { name: 'PL', exact: true }).click();
  await expect(page.getByTestId('ui-bar')).toContainText('Etap 3');
  expect(errors).toEqual([]);
});

test('stuknięcie zarabia, zakup działa, zapis przetrwa odświeżenie', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/');
  const start = await cash(page);

  const zap = page.getByTestId('station-zapiekanki');
  await zap.locator('.station-icon').click({ force: true }); // ikona pulsuje
  await expect.poll(() => cash(page)).toBeGreaterThan(start);

  await zap.locator('.btn.buy').click();
  await expect(zap).toContainText('poz. 2');

  await page.reload();
  await expect(page.getByTestId('station-zapiekanki')).toContainText('poz. 2');
  expect(errors).toEqual([]);
});

test('zarobki offline: okno powitalne po powrocie', async ({ page }) => {
  await page.goto('/');
  // Zapis sprzed 1 godziny z menedżerem zapiekanek
  await page.evaluate(() => {
    const state = (window as any).__ctrl.state;
    state.stations[0].hasManager = true;
    state.stations[0].running = true;
    state.lastSeenMs = Date.now() - 3600_000;
    localStorage.setItem('food-truck-tycoon.save', JSON.stringify({ version: 3, state }));
    (window as any).__ctrl.save = () => {}; // nie nadpisuj przy wyjściu
  });
  await page.reload();
  const dialog = page.getByTestId('offline-dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('1 h');
  await dialog.getByRole('button').click();
  await expect(dialog).toBeHidden();
});

test('menu testowe: dodaj gotówkę', async ({ page }) => {
  await page.goto('/?dev');
  const menu = page.getByTestId('dev-menu');
  await expect(menu).toBeVisible();
  await menu.getByTestId('dev-cash-1000000').click();
  await expect.poll(() => cash(page)).toBeGreaterThan(999_999);
});

test('droga od food trucka do restauracji (menu testowe)', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/?dev');
  const menu = page.getByTestId('dev-menu');
  await menu.getByTestId('dev-cash-1000000000').click();
  await menu.getByRole('button', { name: /Zamknij/ }).click();

  // Bistro
  await expect(page.getByTestId('station-burgery')).toHaveCount(0);
  const card = page.getByTestId('stage-card');
  await expect(card).toContainText('Bistro');
  await card.getByRole('button', { name: /Otwórz/ }).click();
  await expect(page.getByTestId('station-burgery')).toBeVisible();
  await expect(page.getByTestId('cash')).toContainText('mld');

  // Restauracja
  await page.goto('/?dev');
  await page.getByTestId('dev-menu').getByTestId('dev-cash-1000000000000').click();
  await page.getByTestId('dev-menu').getByRole('button', { name: /Zamknij/ }).click();
  await page.getByTestId('stage-card').getByRole('button', { name: /Otwórz/ }).click();
  await expect(page.getByTestId('station-sushi')).toBeVisible();
  await expect(page.getByText('Masz już restaurację')).toBeVisible();

  // Menedżer z ekranu menedżerów
  await page.getByTestId('station-sushi').locator('.btn.buy').click();
  await page.getByTestId('tab-managers').click();
  const kenji = page.getByTestId('manager-kenji');
  await expect(kenji).toContainText('Mistrz Kenji');
  await kenji.getByRole('button', { name: /Zatrudnij/ }).click();
  await expect(kenji).toContainText('Zatrudniony');
  expect(errors).toEqual([]);
});

test('oprawa: wyskakująca kwota po stuknięciu i komunikat o nowym stanowisku', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/');
  await page.getByTestId('station-zapiekanki').locator('.station-icon').click({ force: true });
  await expect(page.locator('.fx-popup').first()).toBeVisible();
  await page.evaluate(() => ((window as any).__ctrl.state.cash = 100));
  await page.getByTestId('station-lemoniada').locator('.btn.buy').click();
  await expect(page.locator('.fx-toast')).toContainText('Nowe stanowisko: Lemoniada');
  await page.getByRole('button', { name: 'Dźwięk' }).click();
  await expect(page.getByRole('button', { name: 'Dźwięk' })).toHaveText('🔇');
  expect(errors).toEqual([]);
});

test('godzina szczytu: start, stukanie zamówień, zarobek', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/?dev');
  await page.getByTestId('dev-menu').getByTestId('dev-rush').click();
  await page.getByTestId('dev-menu').getByRole('button', { name: /Zamknij/ }).click();
  await page.getByTestId('rush-start').click({ force: true }); // przycisk pulsuje
  await expect(page.getByTestId('rush-layer')).toBeVisible();
  const before = await cash(page);
  await page.getByTestId('rush-order').first().dispatchEvent('pointerdown');
  await expect.poll(() => page.evaluate(() => (window as any).__ctrl.state.rush.served)).toBe(1);
  expect(await cash(page)).toBeGreaterThan(before);
  expect(errors).toEqual([]);
});

test('zamówienie specjalne, misje, ulepszenia i franczyza', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/?dev');
  const menu = page.getByTestId('dev-menu');
  await menu.getByTestId('dev-order').click();
  await menu.getByRole('button', { name: /Zamknij/ }).click();

  // Zamówienie specjalne
  const order = page.getByTestId('order-card');
  await expect(order).toContainText('Zamówienie specjalne');
  await order.getByRole('button', { name: 'Przyjmij' }).click();
  await expect(order).toContainText('Zostało');

  // Misje: 3 aktywne; osiągnięcie po zatrudnieniu menedżera
  await page.evaluate(() => {
    const c = (window as any).__ctrl;
    c.devAddCash(1000);
    c.hire('zapiekanki');
  });
  await page.getByTestId('tab-missions').click();
  await expect(page.locator('[data-testid^="mission-"]')).toHaveCount(3);
  await page.getByTestId('achievement-firstManager').getByRole('button').click();
  await expect(page.getByTestId('stars')).toContainText('2');

  // Ulepszenia za gwiazdki
  await page.evaluate(() => (window as any).__ctrl.devAddStars(50));
  await page.getByTestId('tab-upgrades').click();
  await page.getByTestId('upgrade-ingredients').getByRole('button').click();
  await expect(page.getByTestId('upgrade-ingredients')).toContainText('poz. 1');

  // Franczyza
  await page.evaluate(() => (window as any).__ctrl.devAddCash(1e13));
  await page.getByTestId('tab-franchise').click();
  await expect(page.getByTestId('franchise-screen')).toContainText('Polecane');
  await page.getByRole('button', { name: 'Sprzedaj firmę' }).click();
  await page.getByTestId('franchise-confirm').getByRole('button', { name: 'Sprzedaj firmę' }).click();
  await expect(page.getByTestId('franchise-screen')).toContainText('Twoja reputacja: 447');
  expect(await cash(page)).toBe(25);
  expect(errors).toEqual([]);
});
