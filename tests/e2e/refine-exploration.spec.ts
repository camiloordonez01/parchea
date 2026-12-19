import { ensureResults } from './preferences-helper';
import { expect, test } from '@playwright/test';

const harness = (process.env.PARCHEA_TEST_HARNESS_URL ?? 'http://127.0.0.1:4174') + '/tests/e2e/harness.html?fixture=comparison&search=standard';
async function openResults(page: import('@playwright/test').Page) {
  await page.goto(harness);
  await ensureResults(page);
}

test.describe('HU4 · exploración guiada', () => {
  test('afinidad sin saltar filtros y motivo precio con acceso al criterio', async ({ page }) => {
    await openResults(page);
    await page.getByRole('button', { name: 'Más animado', exact: true }).click();
    await expect(page.getByText(/criterios cambiaron|opciones compatibles/i).first()).toBeVisible();
    await page.getByRole('button', { name: 'Precio', exact: true }).click();
    await expect(page.getByText(/Revisar presupuesto/i)).toBeVisible();
  });

  test('exclusión explícita de categoría y retiro del rechazo', async ({ page }) => {
    await openResults(page);
    const category = await page.locator('article').first().getAttribute('data-category');
    await page.getByRole('button', { name: 'No quiero esta categoría', exact: true }).first().click();
    await expect(page.getByText(/Exclusiones activas/)).toBeVisible();
    expect(await page.locator('article').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-category')))).not.toContain(category);
    await page.getByRole('button', { name: /Retirar rechazo de/ }).click();
    await expect(page.getByText(/Exclusiones activas/)).toHaveCount(0);
  });

  test('Algo diferente excluye vistos y no repite resultados', async ({ page }) => {
    await openResults(page);
    const first = await page.locator('article[data-experience-id]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-experience-id')));
    await page.getByRole('button', { name: 'Algo diferente', exact: true }).click();
    const second = await page.locator('article[data-experience-id]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-experience-id')));
    expect(second.every(id => !first.includes(id))).toBe(true);
  });

  test('agotamiento ofrece recuperar opciones anteriores', async ({ page }) => {
    await openResults(page);
    await page.getByRole('button', { name: 'Algo diferente', exact: true }).click();
    await page.getByRole('button', { name: 'Algo diferente', exact: true }).click();
    await expect(page.getByText('Ya viste todas las opciones compatibles.', { exact: false })).toBeVisible();
    await page.getByRole('button', { name: 'Volver a opciones anteriores', exact: true }).click();
    expect(await page.locator('article[data-experience-id]').count()).toBeGreaterThan(0);
  });

  test('detalle/regreso conserva el lote y Nueva búsqueda borra el contexto', async ({ page }) => {
    await openResults(page);
    const before = await page.locator('article[data-experience-id]').count();
    await page.getByRole('button', { name: /Ver detalle/ }).first().click();
    await page.getByRole('button', { name: 'Volver a las opciones', exact: true }).click();
    await expect(page.locator('article[data-experience-id]')).toHaveCount(before);
    await page.getByRole('button', { name: 'Nueva búsqueda', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Dale forma a tu plan' })).not.toBeVisible();
  });
});
