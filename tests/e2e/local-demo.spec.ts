import { ensureResults } from './preferences-helper';
import { checkPreference, fillPreference, selectPreference } from './preferences-helper';
import { expect, test, type Page } from '@playwright/test';

async function completePlan(page: Page) {
  await page.goto('/');
  await checkPreference(page, 'Tengo 18 años o más');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await selectPreference(page, 'Compañía', 'solo');
  await fillPreference(page, 'Tu edad', '');
  await selectPreference(page, 'Cuándo', 'today');
  await selectPreference(page, 'Franja del día', 'night');
  await selectPreference(page, 'Tiempo disponible', '180');
  await selectPreference(page, 'Intención', 'desconectarme');
  await selectPreference(page, 'Presupuesto por persona', 'unlimited');
  await page.getByRole('button', { name: 'Buscar opciones', exact: true }).click();
  await ensureResults(page);
}

test('recorre entrada, preferencias, resultados, detalle y cierre sin red externa', async ({ page }, testInfo) => {
  const external: string[] = [];
  page.on('request', request => {
    if (!request.url().startsWith(String(testInfo.project.use.baseURL))) external.push(request.url());
  });
  await completePlan(page);
  await expect(page.getByRole('heading', { name: 'Opciones para tu plan' })).toBeVisible();
  const firstCard = page.locator('article[data-experience-id]').first();
  await expect(firstCard).toBeVisible();
  await firstCard.getByRole('button', { name: /Ver detalle de/ }).click();
  await expect(page.locator('#detail-title')).toBeFocused();
  await page.getByRole('button', { name: 'Elegir este parche' }).click();
  await expect(page.getByText('Elección de demostración: no se realizó una reserva.')).toBeVisible();
  expect(external).toEqual([]);
});

test('recargar reinicia la sesión sin almacenamiento persistente', async ({ page }) => {
  await completePlan(page);
  await expect(page.getByRole('heading', { name: 'Opciones para tu plan' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Encuentra tu próximo parche' })).toBeVisible();
  await expect(page.locator('input, select')).toHaveCount(1);
  const storage = await page.evaluate(() => ({ local: localStorage.length, session: sessionStorage.length }));
  expect(storage).toEqual({ local: 0, session: 0 });
});

test('el paquete de producción no expone harness ni fixtures de pruebas', async ({ request }) => {
  const harness = await request.get('/tests/e2e/harness.html');
  const fixtures = await request.get('/tests/fixtures/scenarios.ts');
  expect(await harness.text()).not.toContain('Harness exclusivo de pruebas locales');
  expect(await fixtures.text()).not.toContain('searchFixtures');
});
