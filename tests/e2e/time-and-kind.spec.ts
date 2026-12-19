import { ensureResults } from './preferences-helper';
import { fillPreference, preferenceField, selectPreference } from './preferences-helper';
import { expect, test, type Page } from '@playwright/test';
import { catalogFixtures, contextFixtures, searchFixtures } from '../fixtures/scenarios';

const harness = (process.env.PARCHEA_TEST_HARNESS_URL ?? 'http://127.0.0.1:4174') + '/tests/e2e/harness.html';
async function open(page: Page, fixture: keyof typeof catalogFixtures = 'temporal', search: keyof typeof searchFixtures = 'temporal', context: keyof typeof contextFixtures = 'demo') {
  await page.goto(`${harness}?fixture=${fixture}&search=${search}&context=${context}`);
}
async function results(page: Page) {
  await ensureResults(page);
  await expect(page.getByRole('heading', { name: 'Opciones para tu plan' })).toBeVisible();
  expect(await page.locator('article').count()).toBeLessThanOrEqual(3);
}
const card = (page: Page, id: string) => page.locator(`article[data-experience-id="${id}"]`);

test('CT03 cierra a las 20:00: exacta 19:00 cabe y 19:30 no se desplaza', async ({ page }) => {
  await open(page, 'activitiesOnly', 'exact19');
  await results(page);
  await expect(card(page, 'CT03')).toContainText('19:00');
  await page.getByRole('button', { name: 'Editar preferencias' }).click();
  await fillPreference(page, 'Hora exacta (opcional)', '19:30');
  await page.getByRole('button', { name: 'Buscar opciones' }).click();
  await results(page);
  await expect(page.locator('article')).toHaveCount(0);
  await expect(page.locator('.summary')).toContainText('19:30');
});

for (const [search, context, eligible] of [
  ['temporal', 'demo', true], ['exact19', 'demo', false], ['now', 'demo', false],
  ['temporal', 'eventStart', true], ['temporal', 'eventStarted', false],
  ['now', 'eventStart', true], ['now', 'eventStarted', false],
] as const) {
  test(`EV01: ${search} / ${context} / elegible=${eligible}`, async ({ page }) => {
    await open(page, 'concert', search, context);
    await results(page);
    await expect(card(page, 'EV01')).toHaveCount(eligible ? 1 : 0);
    if (eligible) {
      await expect(card(page, 'EV01')).toContainText('Evento');
      await card(page, 'EV01').getByRole('button', { name: /Ver detalle/ }).click();
      await expect(page.locator('.experience-facts')).toContainText('Evento · Fecha y horario ilustrativos: 2027-01-16 20:00');
      await expect(page.locator('.experience-facts')).toContainText('20:00–21:30');
    }
  });
}

test('EV02 familiar solo en su fecha/franja; EV03 solo con rama adulta confirmada', async ({ page }) => {
  await open(page, 'familyEvent', 'familyEvent');
  await results(page);
  await expect(card(page, 'EV02')).toHaveCount(1);
  await page.getByRole('button', { name: 'Editar preferencias' }).click();
  await selectPreference(page, 'Franja del día', 'afternoon');
  await page.getByRole('button', { name: 'Buscar opciones' }).click();
  await results(page);
  await expect(page.locator('article')).toHaveCount(0);
  await open(page, 'familyEvent', 'temporal');
  await results(page);
  await expect(card(page, 'EV02')).toHaveCount(0);
  await open(page, 'adultEvent', 'temporal');
  await results(page);
  await expect(card(page, 'EV03')).toHaveCount(0);
  await open(page, 'adultEvent', 'adultEvent');
  await results(page);
  await expect(card(page, 'EV03')).toHaveCount(1);
});

for (const fixture of ['cancelledEvent', 'startedEvent', 'expiredEvent', 'otherDateEvent', 'crossingEvent', 'incompleteEvent', 'incompleteActivity'] as const) {
  test(`${fixture}: estado vacío conservador`, async ({ page }) => {
    await open(page, fixture);
    await results(page);
    await expect(page.locator('article')).toHaveCount(0);
    await expect(page.getByText('Ninguna experiencia cumple todas tus restricciones vigentes. Tus criterios se mantienen sin cambios.')).toBeVisible();
  });
}

test('final exactamente en medianoche es admisible', async ({ page }) => {
  await open(page, 'midnightEvent');
  await results(page);
  await card(page, 'MIDNIGHT').getByRole('button', { name: /Ver detalle/ }).click();
  await expect(page.locator('.experience-facts')).toContainText('23:00–00:00');
});

test('Hoy, Mañana, Elegir día: +7 incluido, +8 bloqueado y errores corregibles sin perder la hora', async ({ page }) => {
  await open(page, 'activitiesOnly', 'exact19');
  await page.getByRole('button', { name: 'Editar preferencias' }).click();
  await selectPreference(page, 'Cuándo', 'tomorrow');
  await expect(await preferenceField(page, 'Cuándo')).toHaveValue('tomorrow');
  await selectPreference(page, 'Cuándo', 'pick');
  const date = page.getByLabel('Fecha del plan', { exact: true });
  await expect(date).toHaveAttribute('min', '2027-01-16');
  await expect(date).toHaveAttribute('max', '2027-01-23');
  await date.fill('2027-01-24');
  await expect(date).toHaveAttribute('aria-invalid', 'true');
  await page.getByRole('button', { name: 'Buscar opciones' }).click();
  await expect(page.getByRole('heading', { name: 'Dale forma a tu plan' })).toBeVisible();
  await date.fill('2027-01-23');
  await selectPreference(page, 'Franja del día', 'morning');
  const exact = page.getByLabel('Hora exacta (opcional)', { exact: true });
  await expect(exact).toHaveValue('19:00');
  await expect(exact).toHaveAttribute('aria-invalid', 'true');
  await selectPreference(page, 'Franja del día', 'night');
  await expect(exact).toHaveValue('19:00');
  await expect(exact).toHaveAttribute('aria-invalid', 'false');
  await page.getByRole('button', { name: 'Buscar opciones' }).click();
  await results(page);
  await expect(page.locator('.summary')).toContainText('2027-01-23');
  await page.getByRole('button', { name: 'Editar preferencias' }).click();
  await selectPreference(page, 'Cuándo', 'today');
  await expect(await preferenceField(page, 'Cuándo')).toHaveValue('today');
});

test('Ahora oculta franja/hora, conserva segundos y no arrastra la hora al salir', async ({ page }) => {
  await open(page, 'activitiesOnly', 'exact19', 'seconds');
  await page.getByRole('button', { name: 'Editar preferencias' }).click();
  await selectPreference(page, 'Cuándo', 'now');
  await expect(page.getByLabel('Franja del día', { exact: true })).toHaveCount(0);
  await expect(page.getByLabel('Hora exacta (opcional)', { exact: true })).toHaveCount(0);
  await expect(page.getByText(/Usamos las/)).toContainText('18:00:37');
  await page.getByRole('button', { name: 'Buscar opciones' }).click();
  await results(page);
  await expect(card(page, 'CT03')).toContainText('18:00');
  await page.getByRole('button', { name: /Ver detalle de/ }).click();
  await expect(page.getByRole('heading', { name: 'Paseo de observación' })).toBeVisible();
  await expect(page.getByText(/Intervalo propuesto:/)).toContainText('18:00:37–19:00:37');
  await page.getByRole('button', { name: 'Volver a las opciones' }).click();
  await page.getByRole('button', { name: 'Editar preferencias' }).click();
  await selectPreference(page, 'Cuándo', 'tomorrow');
  await expect(await preferenceField(page, 'Hora exacta (opcional)')).toHaveValue('');
  await expect(await preferenceField(page, 'Franja del día')).toHaveValue('');
});

test('FR-021 Todos→Actividades→Eventos→Todos conserva las respuestas y limita a tres', async ({ page }) => {
  await open(page, 'mixedKinds');
  await results(page);
  await expect(page.locator('article')).toHaveCount(3);
  for (const kind of ['recurring', 'event', 'all'] as const) {
    await page.getByRole('button', { name: 'Editar preferencias' }).click();
    await selectPreference(page, 'Tipo de experiencia', kind);
    await expect(await preferenceField(page, 'Cuándo')).toHaveValue('today');
    await expect(await preferenceField(page, 'Franja del día')).toHaveValue('night');
    await expect(await preferenceField(page, 'Tiempo disponible')).toHaveValue('120');
    await expect(await preferenceField(page, 'Presupuesto por persona')).toHaveValue('40000');
    await expect(await preferenceField(page, 'Compañía')).toHaveValue('solo');
    await expect(await preferenceField(page, 'Intención')).toHaveValue('unsure');
    await expect(await preferenceField(page, 'Podemos empezar por…')).toHaveValue('variety');
    await page.getByRole('button', { name: 'Buscar opciones' }).click();
    await results(page);
    const ids = await page.locator('article').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-experience-id')));
    expect(ids.length).toBe(kind === 'event' ? 1 : 3);
    if (kind === 'event') expect(ids).toEqual(['EV01']);
    if (kind === 'recurring') expect(ids.every(id => id?.startsWith('CT'))).toBe(true);
  }
});

for (const [fixture, kind] of [['activitiesOnly', 'event'], ['eventsOnly', 'recurring']] as const) {
  test(`FR-021 ${fixture} sin oferta de ${kind}`, async ({ page }) => {
    await open(page, fixture);
    await page.getByRole('button', { name: 'Editar preferencias' }).click();
    await selectPreference(page, 'Tipo de experiencia', kind);
    await page.getByRole('button', { name: 'Buscar opciones' }).click();
    await results(page);
    await expect(page.locator('article')).toHaveCount(0);
    await page.getByRole('button', { name: 'Revisar tipo de experiencia' }).click();
    await expect(await preferenceField(page, 'Tipo de experiencia')).toHaveValue(kind);
    await expect(await preferenceField(page, 'Presupuesto por persona')).toHaveValue('40000');
  });
}

test('Cartago mantiene fecha, intervalos y segundos en distintas zonas del dispositivo', async ({ browser }) => {
  const observations: string[] = [];
  for (const timezoneId of ['America/Bogota', 'Asia/Tokyo', 'America/Los_Angeles']) {
    const context = await browser.newContext({ timezoneId, viewport: { width: 320, height: 740 } });
    try {
      const page = await context.newPage();
      const parts: string[] = [];
      for (const [fixture, search, reference] of [['activitiesOnly', 'now', 'seconds'], ['concert', 'temporal', 'late']] as const) {
        await open(page, fixture, search, reference);
        parts.push(await page.locator('time').innerText(), await page.locator('.summary').innerText());
        await results(page);
        parts.push(await page.getByRole('status').innerText());
        if (fixture === 'activitiesOnly') parts.push(await card(page, 'CT03').innerText());
        // Cartago's late reference is already tomorrow in UTC/Tokyo.
        await page.getByRole('button', { name: 'Editar preferencias' }).click();
        parts.push(await (await preferenceField(page, 'Cuándo')).inputValue());
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      }
      observations.push(parts.join('\n'));
    } finally { await context.close(); }
  }
  expect(observations[1]).toBe(observations[0]);
  expect(observations[2]).toBe(observations[0]);
});
