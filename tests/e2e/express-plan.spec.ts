import { ensureResults } from './preferences-helper';
import { checkPreference, fillPreference, preferenceField, selectPreference } from './preferences-helper';
import { expect, test, type Page } from '@playwright/test';
import { evaluateEligibility } from '../../src/domain/eligibility';
import { validatePreferences } from '../../src/domain/validate-preferences';
import { catalog, demoContext, preferences } from '../fixtures/temporal-context';
import type { PreferenceDraft } from '../../src/domain/model';

async function enter(page: Page) {
  await page.goto('/');
  await checkPreference(page, 'Tengo 18 años o más');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
}
async function soloPlan(page: Page) {
  await selectPreference(page, 'Compañía', 'solo');
  await fillPreference(page, 'Tu edad', '');
  await selectPreference(page, 'Cuándo', 'today');
  await selectPreference(page, 'Franja del día', 'night');
  await selectPreference(page, 'Tiempo disponible', '180');
  await selectPreference(page, 'Intención', 'desconectarme');
  await selectPreference(page, 'Presupuesto por persona', 'unlimited');
}
async function search(page: Page) {
  await page.getByRole('button', { name: 'Buscar opciones', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Tu plan en Cartago' })).toBeVisible();
  await ensureResults(page);
}
async function assertEligibleCards(page: Page, patch: PreferenceDraft = {}) {
  const validation = validatePreferences({ ...preferences(), ...patch }, demoContext);
  expect(validation.valid).toBe(true);
  if (!validation.valid) throw new Error('Test preferences must be valid');
  const cards = page.locator('article[data-experience-id]');
  const count = await cards.count();
  expect(count).toBeGreaterThan(0);
  expect(count).toBeLessThanOrEqual(3);
  const ids: string[] = [];
  for (const card of await cards.all()) {
    const id = (await card.getAttribute('data-experience-id'))!;
    ids.push(id);
    const e = catalog.experiences.find(item => item.id === id)!;
    const result = evaluateEligibility(e, validation.preferences, demoContext);
    expect(result.eligible, id).toBe(true);
    if (result.eligible) {
      await expect(card).toContainText(result.proposedStart.slice(11, 16));
    }
    await expect(card).toContainText('Ilustrativo');
    await expect(card).toContainText('por persona');
    await expect(card.locator('img')).toBeVisible();
  }
  expect(new Set(ids).size).toBe(ids.length);
  await expect(page.getByRole('heading', { name: 'Opciones para tu plan' })).toBeFocused();
}

test('1.1 entrada exige confirmación explícita y permite continuar sin cuenta', async ({ page }) => {
  await page.goto('/');
  const checkbox = page.getByLabel('Tengo 18 años o más', { exact: true });
  await expect(checkbox).not.toBeChecked();
  await expect(page.getByText('Cartago · Demo')).toBeVisible();
  await expect(page.getByText(/Catálogo ilustrativo/)).toBeVisible();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(page.getByRole('alert')).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Dale forma a tu plan' })).toHaveCount(0);
  await checkbox.focus(); await page.keyboard.press('Space'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Dale forma a tu plan' })).toBeFocused();
});

test('1.2–1.4 composiciones, edades colectivas e individuales sin respuestas inventadas', async ({ page }) => {
  await enter(page);
  await selectPreference(page, 'Compañía', 'solo');
  await expect(page.getByLabel('Tu edad', { exact: true })).toHaveAttribute('type', 'number');
  await fillPreference(page, 'Tu edad', '');
  await selectPreference(page, 'Compañía', 'pareja');
  await expect(page.getByText('El plan será para dos personas.', { exact: true })).toBeVisible();
  await expect(await preferenceField(page, 'Edad de la persona menor')).toHaveValue('');
  await expect(await preferenceField(page, 'Edad de la persona mayor')).toHaveValue('');
  await fillPreference(page, 'Edad de la persona menor', '22');
  await fillPreference(page, 'Edad de la persona mayor', '22');
  for (const company of ['amigos', 'familia']) {
    await selectPreference(page, 'Compañía', company);
    await expect(page.getByLabel('Tamaño del grupo (incluyéndote)')).toHaveValue('2');
    await expect(await preferenceField(page, 'Edad de la persona menor')).toHaveValue('22');
  }
  await selectPreference(page, 'Compañía', 'solo');
  await expect(page.getByLabel('Tu edad')).toHaveValue('');
  await expect(page.getByLabel('Edad de la persona menor', { exact: true })).toHaveCount(0);
});

test('búsqueda familiar con menores, fecha, presupuesto y condiciones solo muestra elegibles', async ({ page }) => {
  await enter(page);
  await soloPlan(page);
  await selectPreference(page, 'Compañía', 'familia');
  await fillPreference(page, 'Tamaño del grupo (incluyéndote)', '4');
  await fillPreference(page, 'Edad de la persona menor', '8');
  await fillPreference(page, 'Edad de la persona mayor', '40');
  await selectPreference(page, 'Cuándo', 'tomorrow');
  await selectPreference(page, 'Franja del día', 'afternoon');
  await selectPreference(page, 'Tiempo disponible', '120');
  await selectPreference(page, 'Intención', 'compartir');
  await selectPreference(page, 'Presupuesto por persona', '20000');
  await checkPreference(page, 'Sin alcohol');
  await checkPreference(page, 'Acceso sin escalones');
  await expect(page.getByLabel('Bajo techo', { exact: true })).not.toBeChecked();
  await search(page);
  await expect(page.getByRole('region', { name: 'Tu plan en Cartago' })).toContainText('2027-01-17');
  await expect(page.getByRole('region', { name: 'Tu plan en Cartago' })).toContainText('8–40 años');
  await assertEligibleCards(page, { company: 'familia', groupSize: 4, age: { menor: 8, mayor: 40 }, dateMode: 'tomorrow', selectedDate: '2027-01-17', slot: 'afternoon', maxDurationMinutes: 120, intent: 'compartir', budget: { cap: 20000 }, requiredConditions: ['noAlcohol', 'stepFree'] });
});

for (const [rescue, intent, label] of [['rest', 'desconectarme', 'Desconectarme'], ['activate', 'divertirme', 'Activarme, energía alta'], ['new', 'descubrir', 'Descubrir algo'], ['variety', 'variety', 'Variedad']] as const) {
  test(`1.5 rescate ${rescue} llega a resultados reales`, async ({ page }) => {
    await enter(page); await soloPlan(page);
    await selectPreference(page, 'Intención', 'unsure');
    await selectPreference(page, 'Podemos empezar por…', rescue);
    await search(page);
    await expect(page.getByRole('region', { name: 'Tu plan en Cartago' })).toContainText(label);
    await assertEligibleCards(page, { intent, preferredEnergy: rescue === 'activate' ? 'high' : null });
  });
}

test('1.3 y 1.6 errores vinculados y edición conservan respuestas compatibles', async ({ page }) => {
  await enter(page); await soloPlan(page);
  await selectPreference(page, 'Compañía', 'pareja');
  await fillPreference(page, 'Edad de la persona menor', '35');
  await fillPreference(page, 'Edad de la persona mayor', '22');
  await page.getByRole('button', { name: 'Buscar opciones', exact: true }).click();
  await expect(page.getByRole('alert')).toBeFocused();
  await expect(page.getByLabel('Edad de la persona menor', { exact: true })).toHaveAttribute('aria-describedby', 'age-error');
  await page.getByRole('link', { name: /^Edades:/ }).click();
  await expect(page.locator('#age')).toBeFocused();
  await fillPreference(page, 'Edad de la persona mayor', '35');
  await expect(await preferenceField(page, 'Presupuesto por persona')).toHaveValue('unlimited');
  await search(page);
  await assertEligibleCards(page, { company: 'pareja', groupSize: 2, age: { menor: 35, mayor: 35 } });
  await page.getByRole('button', { name: 'Editar preferencias', exact: true }).click();
  await selectPreference(page, 'Compañía', 'solo');
  await expect(page.getByLabel('Tu edad')).toHaveValue('');
  await expect(await preferenceField(page, 'Franja del día')).toHaveValue('night');
  await fillPreference(page, 'Tu edad', '');
  await selectPreference(page, 'Presupuesto por persona', 'free');
  await selectPreference(page, 'Cuándo', 'pick');
  await fillPreference(page, 'Fecha del plan', '2027-01-23');
  await search(page);
  await expect(page.getByRole('region', { name: 'Tu plan en Cartago' })).toContainText('Solo gratis');
  await assertEligibleCards(page, { budget: 'free', dateMode: 'pick', selectedDate: '2027-01-23' });
});

test('plan picante pendiente bloquea; cambio incompatible revoca autorización', async ({ page }) => {
  await enter(page); await soloPlan(page);
  await selectPreference(page, 'Intención', 'adult');
  await page.getByRole('button', { name: 'Buscar opciones', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Elige una rama compatible');
  await selectPreference(page, 'Compañía', 'pareja');
  await fillPreference(page, 'Edad de la persona menor', '20');
  await fillPreference(page, 'Edad de la persona mayor', '30');
  await selectPreference(page, 'Rama adulta', 'intimidad');
  await expect(page.getByLabel('Confirmo que todas las personas tienen 18 años o más')).not.toBeChecked();
  await checkPreference(page, 'Confirmo que todas las personas tienen 18 años o más');
  await fillPreference(page, 'Edad de la persona menor', '12');
  await expect(await preferenceField(page, 'Intención')).toHaveValue('');
  await expect(page.getByLabel('Rama adulta', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Buscar opciones', exact: true }).click();
  await expect(page.locator('.summary')).toContainText('Variedad');
});

test('recorrido por teclado a 320 px, foco de resultados y ausencia de desbordamiento', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  await page.keyboard.press('Tab'); await expect(page.getByLabel('Tengo 18 años o más', { exact: true })).toBeFocused();
  await page.keyboard.press('Space'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  const choose = async (label: string, key: string) => { await (await preferenceField(page, label)).focus(); await page.keyboard.press(key); };
  await choose('Compañía', 'ArrowDown');
  await choose('Cuándo', 'ArrowDown');
  await choose('Franja del día', 'End');
  await choose('Tiempo disponible', 'End');
  await choose('Intención', 'ArrowDown');
  await choose('Presupuesto por persona', 'ArrowDown');
  await page.getByRole('button', { name: 'Buscar opciones', exact: true }).focus(); await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Opciones para tu plan', exact: true })).toBeFocused();
  await assertEligibleCards(page, { budget: 'free' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/hu1-mobile.png', fullPage: true });
});
