import { ensureResults } from './preferences-helper';
import { checkPreference } from './preferences-helper';
import { expect, test, type Page } from '@playwright/test';

async function enterPreferences(page: Page) {
  await page.goto('/');
  await checkPreference(page, 'Tengo 18 años o más');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
}

test.describe('accesibilidad transversal del recorrido local', () => {
  test('mantiene una columna usable a 320 px y un foco visible por teclado', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await enterPreferences(page);
    await expect(page.getByRole('heading', { name: 'Dale forma a tu plan' })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow).toBe(false);
    const controls = page.locator('button, input, select');
    for (const control of await controls.all()) {
      if (!await control.isVisible()) continue;
      const box = await control.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus-visible')).toHaveCount(1);
    await expect(page.locator(':focus-visible')).toHaveCSS('outline-style', 'solid');
  });

  test('expone el error inicial y enlaza los errores de preferencias', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Continuar', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('18 años');
    await expect(page.locator('#entry-error')).toBeFocused();
    await checkPreference(page, 'Tengo 18 años o más');
    await page.getByRole('button', { name: 'Continuar', exact: true }).click();
    await page.getByRole('button', { name: 'Buscar opciones', exact: true }).click();
    await expect(page.locator('.error-summary')).toBeVisible();
    await expect(page.locator('.error-summary a').first()).toHaveAttribute('href', /#.+/);
  });

  test('muestra estados vacíos y de catálogo sin ocultar la causa', async ({ page }, testInfo) => {
    const origin = testInfo.config.metadata.harnessBaseURL as string;
    await page.goto(`${origin}/tests/e2e/harness.html?fixture=empty&search=standard`);
    await ensureResults(page);
    await expect(page.getByRole('status')).toContainText('No hay opciones');
    await expect(page.getByText(/catálogo de demostración está vacío/i)).toBeVisible();
  });
});
