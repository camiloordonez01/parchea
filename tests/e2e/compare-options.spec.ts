import { ensureResults } from './preferences-helper';
import { selectPreference } from './preferences-helper';
import { expect, test, type Page } from '@playwright/test';
import { catalogFixtures, searchFixtures, contextFixtures } from '../fixtures/scenarios';
import { evaluateEligibility } from '../../src/domain/eligibility';
import { recommend } from '../../src/domain/recommend';

type Fixture = keyof typeof catalogFixtures;
type Search = keyof typeof searchFixtures;
const harness = (process.env.PARCHEA_TEST_HARNESS_URL ?? 'http://127.0.0.1:4174') + '/tests/e2e/harness.html';
async function search(page: Page, fixture: Fixture, criteria: Search = 'standard') {
  await page.goto(`${harness}?fixture=${fixture}&search=${criteria}`);
  await ensureResults(page);
}
async function assertDomainBatch(page: Page, fixture: Fixture, criteria: Search) {
  const snapshot = catalogFixtures[fixture], preferences = searchFixtures[criteria];
  const expected = recommend(snapshot, preferences, contextFixtures.demo);
  const ids = await page.locator('article[data-experience-id]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-experience-id')));
  expect(ids).toEqual(expected.status === 'results' ? expected.recommendations.map(item => item.experienceId) : []);
  expect(ids.length).toBeLessThanOrEqual(3);
  for (const id of ids) expect(evaluateEligibility(snapshot.experiences.find(item => item.id === id)!, preferences, contextFixtures.demo).eligible).toBe(true);
  return ids;
}

test('escenario 1: hasta tres distintas, variedad y lotes de una o dos sin relleno', async ({ page }) => {
  await search(page, 'comparison', 'variety');
  const ids = await assertDomainBatch(page, 'comparison', 'variety');
  expect(new Set(ids).size).toBe(3);
  expect(new Set(ids.map(id => catalogFixtures.comparison.experiences.find(item => item.id === id)!.category)).size).toBe(3);
  for (const fixture of ['group-price', 'minimum-age'] as const) {
    const criteria = fixture === 'group-price' ? 'group-high' : 'family-six';
    await search(page, fixture, criteria);
    await expect(page.locator('article')).toHaveCount(1);
    await assertDomainBatch(page, fixture, criteria);
  }
  await search(page, 'prices', 'cap');
  await expect(page.locator('article')).toHaveCount(2);
  await assertDomainBatch(page, 'prices', 'cap');
});

test('escenario 2: AC01 usa el máximo grupal y presenta persona, total y base', async ({ page }) => {
  await search(page, 'group-price', 'group-low');
  await assertDomainBatch(page, 'group-price', 'group-low');
  await expect(page.getByText('Ninguna experiencia cumple', { exact: false })).toBeVisible();
  await search(page, 'group-price', 'group-high');
  await assertDomainBatch(page, 'group-price', 'group-high');
  const card = page.locator('article');
  await expect(card).toContainText('60.000');
  await card.getByRole('button', { name: /Ver detalle/ }).click();
  const detail = page.locator('section[aria-labelledby="detail-title"]');
  await expect(detail).toContainText('120.000');
  await expect(detail).toContainText('por grupo');
  await expect(detail).toContainText('10:00–23:00');
  await expect(detail).toContainText('19:00–21:00');
});

for (const condition of ['noAlcohol', 'stepFree', 'indoors'] as const) {
  test(`escenario 3: condición ${condition} true/false/null y desconocidos explícitos`, async ({ page }) => {
    await search(page, 'conditions', condition);
    expect(await assertDomainBatch(page, 'conditions', condition)).toEqual(['YES']);
    await search(page, 'conditions');
    await assertDomainBatch(page, 'conditions', 'standard');
    await page.locator('[data-experience-id="NO"]').getByRole('button', { name: /Ver detalle/ }).click();
    await expect(page.locator('.experience-facts')).toContainText('No');
    await page.getByRole('button', { name: 'Volver a las opciones', exact: true }).click();
    const unknown = page.locator('[data-experience-id="UNKNOWN"]');
    await expect(unknown).toContainText('Precio desconocido');
    await unknown.getByRole('button', { name: /Ver detalle/ }).click();
    await expect(page.locator('.experience-facts')).toContainText('Desconocido');
    await expect(page.locator('.experience-facts')).toContainText('Sin alcohol');
    await search(page, 'conditions', 'cap');
    expect(await assertDomainBatch(page, 'conditions', 'cap')).not.toContain('UNKNOWN');
  });
}

test('escenario 3: mínimo cero con máximo positivo no es gratis', async ({ page }) => {
  await search(page, 'prices');
  await expect(page.locator('[data-experience-id="PARTIAL"]')).not.toContainText('Gratis');
  await search(page, 'prices', 'free');
  expect(await assertDomainBatch(page, 'prices', 'free')).toEqual(['FREE']);
});

test('precio grupal indivisible: comparar antes de redondear la presentación', async ({ page }) => {
  await search(page, 'fractional-group', 'fraction-low');
  expect(await assertDomainBatch(page, 'fractional-group', 'fraction-low')).toEqual([]);
  await search(page, 'fractional-group', 'fraction-high');
  expect(await assertDomainBatch(page, 'fractional-group', 'fraction-high')).toEqual(['FRACTION']);
  await expect(page.locator('article')).toContainText('40.000,33');
  await page.getByRole('button', { name: /Ver detalle/ }).click();
  await expect(page.locator('.experience-facts')).toContainText('120.001');
});

test('escenario 4: CT16 respeta mínimo 6 sin vetar público mayor', async ({ page }) => {
  for (const criteria of ['family-young', 'family-six'] as const) {
    const candidate = catalogFixtures['minimum-age'].experiences[0]!;
    expect(evaluateEligibility(candidate, searchFixtures[criteria], contextFixtures.demo).eligible).toBe(criteria === 'family-six');
    await search(page, 'minimum-age', criteria);
    await assertDomainBatch(page, 'minimum-age', criteria);
  }
  await search(page, 'older-audience', 'older');
  await expect(page.locator('article')).toHaveCount(1);
  await assertDomainBatch(page, 'older-audience', 'older');
});

test('escenario 5: recuperación explícita, sin coincidencias y catálogo vacío/invalidado distintos', async ({ page }) => {
  await search(page, 'group-price', 'group-low');
  const summary = page.getByRole('region', { name: 'Tu plan en Cartago' });
  await expect(summary).toContainText('40.000');
  await expect(page.locator('article')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Revisar presupuesto', exact: true })).toBeVisible();
  await expect(summary).toContainText('40.000');
  await page.getByRole('button', { name: 'Revisar presupuesto', exact: true }).click();
  await expect(page.getByLabel('Presupuesto por persona', { exact: true })).toBeFocused();
  await expect(page.getByLabel('Presupuesto por persona', { exact: true })).toHaveValue('40000');
  await selectPreference(page, 'Presupuesto por persona', '70000');
  await page.getByRole('button', { name: 'Buscar opciones', exact: true }).click();
  await ensureResults(page);
  await expect(page.locator('article')).toHaveCount(1);
  for (const fixture of ['empty', 'no-usable-rows'] as const) {
    await search(page, fixture);
    await expect(page.getByText(fixture === 'empty' ? 'El catálogo de demostración está vacío.' : 'No hay registros utilizables: hay datos del catálogo por corregir.', { exact: true })).toBeVisible();
    await expect(page.locator('article')).toHaveCount(0);
    await expect(page.getByText('Ya viste todas', { exact: false })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Revisar presupuesto', exact: true })).toHaveCount(0);
  }
  await page.goto(`${harness}?fixture=comparison&search=invalid`);
  await expect(page.getByRole('heading', { name: 'Revisa estas respuestas' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Buscar opciones', exact: true })).toBeVisible();
  await expect(page.locator('article[data-experience-id]')).toHaveCount(0);
});

test('escenario 6: orden y razones deterministas; detalle y regreso conservan el lote', async ({ page }) => {
  await search(page, 'comparison');
  const before = await page.locator('.results-list').innerText();
  const summary = await page.locator('.summary').innerText();
  await page.getByRole('button', { name: /Ver detalle/ }).first().click();
  await expect(page.getByRole('heading', { level: 2, name: 'Opción A' })).toBeFocused();
  await expect(page.locator('.summary')).toHaveText(summary, { useInnerText: true });
  await expect(page.getByText('Catálogo ilustrativo. Los precios, horarios y disponibilidad son ejemplos.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Elegir este parche', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Reservar|Pagar/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Volver a las opciones', exact: true }).click();
  await expect(page.locator('.results-list')).toHaveText(before, { useInnerText: true });
  await expect(page.getByRole('heading', { name: 'Opciones para tu plan', exact: true })).toBeFocused();
  await search(page, 'comparison');
  await expect(page.locator('.results-list')).toHaveText(before, { useInnerText: true });
  await expect(page.locator('.results-list')).not.toContainText('%');
});

test('horario fechado, teclado y presentación a 320px y ampliación 200%', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await search(page, 'event');
  await expect(page.locator('article')).toContainText('Evento');
  await expect(page.locator('article img')).toBeVisible();
  await expect(page.locator('article')).toContainText('19:00');
  await page.keyboard.press('Tab');
  const details = page.getByRole('button', { name: /Ver detalle/ });
  await expect(details).toBeFocused();
  await page.screenshot({ path: test.info().outputPath('results-320.png'), fullPage: true });
  const box = await details.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(44);
  expect(box!.width).toBeGreaterThanOrEqual(44);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 2, name: 'Opción EVENT' })).toBeFocused();
  await expect(page.locator('.experience-facts')).toContainText('2027-01-16');
  await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('detail-320-zoom200.png'), fullPage: true });
  await page.getByRole('button', { name: 'Volver a las opciones', exact: true }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});
