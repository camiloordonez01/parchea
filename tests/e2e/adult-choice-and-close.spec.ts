import { ensureResults } from './preferences-helper';
import { checkPreference, fillPreference, preferenceField, selectPreference } from './preferences-helper';
import { expect, test, type Page } from '@playwright/test';

const harness = (process.env.PARCHEA_TEST_HARNESS_URL ?? 'http://127.0.0.1:4174') + '/tests/e2e/harness.html';

async function openAdultSummary(page: Page, search = 'adult-intimacy') {
  await page.goto(`${harness}?fixture=base&search=${search}`);
}

async function openAdultResults(page: Page, search = 'adult-intimacy') {
  await openAdultSummary(page, search);
  await ensureResults(page);
}

async function chooseAdultBranch(page: Page, branch: 'intimidad' | 'coqueteo') {
  await page.getByRole('button', { name: 'Editar preferencias', exact: true }).click();
  if (branch === 'coqueteo') await selectPreference(page, 'Compañía', 'amigos');
  await selectPreference(page, 'Intención', 'adult');
  const branchSelect = page.getByLabel('Rama adulta', { exact: true });
  await expect(branchSelect).toHaveValue('');
  await expect(page.getByLabel('Confirmo que todas las personas tienen 18 años o más', { exact: true })).toBeDisabled();
  await branchSelect.selectOption(branch);
  await checkPreference(page, 'Confirmo que todas las personas tienen 18 años o más');
}

test.describe('HU5 · elección adulta y cierre', () => {
  test('rama adulta y confirmación aparecen sin preselección', async ({ page }) => {
    await openAdultSummary(page);
    await chooseAdultBranch(page, 'intimidad');
    await expect(page.getByLabel('Rama adulta', { exact: true })).toHaveValue('intimidad');
    await expect(page.getByLabel('Confirmo que todas las personas tienen 18 años o más', { exact: true })).toBeChecked();
  });

  test('búsquedas íntima y de coqueteo respetan sus alcances', async ({ page }) => {
    await openAdultResults(page, 'adult-intimacy');
    await expect(page.locator('[data-experience-id="AC01"]')).toHaveCount(1);
    await expect(page.locator('[data-experience-id="EV03"]')).toHaveCount(0);
    await openAdultResults(page, 'adult-flirt');
    await expect(page.locator('[data-experience-id="EV03"]')).toHaveCount(1);
    await expect(page.locator('[data-experience-id="AC01"]')).toHaveCount(0);
  });

  test('volver conserva resultados y cambiar de rama requiere nueva confirmación', async ({ page }) => {
    await openAdultResults(page);
    await page.getByRole('button', { name: /Ver detalle/ }).first().click();
    await page.getByRole('button', { name: 'Volver a las opciones', exact: true }).click();
    await expect(page.locator('[data-experience-id="AC01"]')).toHaveCount(1);
    await chooseAdultBranch(page, 'coqueteo');
    await page.getByRole('button', { name: 'Buscar opciones', exact: true }).click();
    await ensureResults(page);
    await expect(page.locator('[data-experience-id="AC01"]')).toHaveCount(0);
    await expect(page.locator('[data-experience-id="EV03"]')).toHaveCount(1);
  });

  test('un rango con menores revoca la rama adulta y permite continuar con variedad', async ({ page }) => {
    await openAdultSummary(page);
    await page.getByRole('button', { name: 'Editar preferencias', exact: true }).click();
    await fillPreference(page, 'Edad de la persona menor', '17');
    await expect(await preferenceField(page, 'Intención')).toHaveValue('');
    await expect(page.getByLabel('Rama adulta', { exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: 'Buscar opciones', exact: true }).click();
    await expect(page.locator('.summary')).toContainText('Variedad');
    await expect(page.locator('.summary')).not.toContainText('Todos adultos confirmados');
  });

  test('cambiar compañía revoca intimidad sin arrastrar autorización', async ({ page }) => {
    await openAdultSummary(page);
    await page.getByRole('button', { name: 'Editar preferencias', exact: true }).click();
    await selectPreference(page, 'Compañía', 'amigos');
    await fillPreference(page, 'Tamaño del grupo (incluyéndote)', '3');
    await expect(await preferenceField(page, 'Intención')).toHaveValue('');
    await expect(page.getByLabel('Rama adulta', { exact: true })).toHaveCount(0);
  });

  test('Elegir este parche muestra un cierre de demo sin reserva, pago ni contacto', async ({ page }) => {
    await openAdultResults(page);
    await page.getByRole('button', { name: /Ver detalle/ }).first().click();
    await page.getByRole('button', { name: 'Elegir este parche', exact: true }).click();
    await expect(page.getByRole('heading', { name: /Elegiste/ })).toBeFocused();
    await expect(page.getByText('Elección de demostración: no se realizó una reserva.', { exact: true })).toBeVisible();
    await expect(page.getByText('Cartago · Catálogo ilustrativo.', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /Reservar|Pagar|Contacto/ })).toHaveCount(0);
    await page.getByRole('button', { name: 'Volver a resultados', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Opciones para tu plan', exact: true })).toBeVisible();
  });
});
