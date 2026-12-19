import { ensureResults } from './preferences-helper';
import { expect, test, type Locator, type Page } from '@playwright/test';

const harness = (process.env.PARCHEA_TEST_HARNESS_URL ?? 'http://127.0.0.1:4174') + '/tests/e2e/harness.html?fixture=comparison&search=standard';
const cards = (page: Page) => page.locator('article[data-experience-id]');
async function openResults(page: Page) {
  await page.goto(harness);
  await ensureResults(page);
  await expect(cards(page).first()).toBeVisible();
}
async function openAssistant(page: Page) {
  await page.getByRole('button', { name: 'Ayúdame a elegir', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  return page.getByRole('dialog');
}
async function reply(page: Page, text: string) {
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Tu respuesta', { exact: true }).fill(text);
  await dialog.getByRole('button', { name: 'Enviar respuesta', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Enviar respuesta', exact: true })).toBeEnabled();
}
for (const origin of ['results', 'detail', 'chosen'] as const) {
  test(`cancelar y confirmar un refinamiento desde ${origin}`, async ({ page }) => {
    await openResults(page);
    const ids = await cards(page).evaluateAll(nodes => nodes.map(node => node.getAttribute('data-experience-id')));
    if (origin !== 'results') await page.getByRole('button', { name: /Ver detalle de/ }).first().click();
    if (origin === 'chosen') await page.getByRole('button', { name: 'Elegir este parche', exact: true }).click();
    const dialog = await openAssistant(page);
    await reply(page, '20 mil');
    await dialog.getByRole('button', { name: 'Revisar propuesta', exact: true }).click();
    await dialog.getByRole('button', { name: 'Cancelar', exact: true }).click();
    await expect(page.locator('main')).toHaveAttribute('data-phase', origin);
    await expect(page.getByText('Sin tope definido', { exact: true })).toBeVisible();
    if (origin !== 'results') {
      await page.getByRole('button', { name: origin === 'detail' ? 'Volver a las opciones' : 'Volver a resultados', exact: true }).click();
    }
    expect(await cards(page).evaluateAll(nodes => nodes.map(node => node.getAttribute('data-experience-id')))).toEqual(ids);
    if (origin !== 'results') await page.getByRole('button', { name: /Ver detalle de/ }).first().click();
    if (origin === 'chosen') await page.getByRole('button', { name: 'Elegir este parche', exact: true }).click();
    await openAssistant(page);
    await dialog.getByRole('button', { name: 'Mostrar resultados', exact: true }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Opciones para tu plan' })).toBeFocused();
    await expect(page.getByText(/Hasta.*20\.000 por persona/)).toBeVisible();
    await page.getByRole('button', { name: /Ver detalle de/ }).first().click();
    await page.getByRole('button', { name: 'Volver a las opciones', exact: true }).click();
    await expect(cards(page).first()).toBeVisible();
  });
}

test('editar manualmente invalida el resumen anterior y exige revisar el borrador actualizado', async ({ page }) => {
  await openResults(page);
  const dialog = await openAssistant(page);
  await reply(page, 'gratis');
  await dialog.getByRole('button', { name: 'Revisar propuesta', exact: true }).click();
  await dialog.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await page.getByRole('button', { name: 'Precio', exact: true }).click();
  await page.getByRole('button', { name: 'Revisar presupuesto', exact: true }).click();
  await page.getByLabel('Presupuesto por persona', { exact: false }).selectOption('40000');
  await openAssistant(page);
  await expect(dialog.getByText('La búsqueda cambió.', { exact: false }).last()).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Mostrar resultados', exact: true })).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Revisar propuesta', exact: true }).click();
  await expect(dialog.getByText(/Hasta.*40\.000 por persona/)).toBeVisible();
  await expect(dialog.getByText('Solo gratis', { exact: true })).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Mostrar resultados', exact: true }).click();
  await expect(page.getByText(/Hasta.*40\.000 por persona/)).toBeVisible();
});

test('aclara presupuesto sin cambiar resultados y conserva volver/restaurar tras refinar', async ({ page }) => {
  await openResults(page);
  const dialog = await openAssistant(page);
  await reply(page, 'más barato');
  await expect(dialog.getByText('Elige un presupuesto por persona:', { exact: false })).toBeVisible();
  await reply(page, '40 mil');
  await dialog.getByRole('button', { name: 'Revisar propuesta', exact: true }).click();
  await dialog.getByRole('button', { name: 'Mostrar resultados', exact: true }).click();
  await page.getByRole('button', { name: 'Algo diferente', exact: true }).click();
  const previous = await cards(page).evaluateAll(nodes => nodes.map(node => node.getAttribute('data-experience-id')));
  await page.getByRole('button', { name: 'Algo diferente', exact: true }).click();
  await page.getByRole('button', { name: /Volver a opciones anteriores/ }).click();
  expect(await cards(page).evaluateAll(nodes => nodes.map(node => node.getAttribute('data-experience-id')))).toEqual(previous);
  await page.getByRole('button', { name: /Ver detalle de/ }).first().click();
  await page.getByRole('button', { name: 'Elegir este parche', exact: true }).click();
  await page.getByRole('button', { name: 'Volver a resultados', exact: true }).click();
  expect(await cards(page).evaluateAll(nodes => nodes.map(node => node.getAttribute('data-experience-id')))).toEqual(previous);
  await expect(page.getByText(/Hasta.*40\.000 por persona/)).toBeVisible();
});
const launcher = (page: Page) => page.getByRole('button', { name: 'Ayúdame a elegir', exact: true });
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Ayúdame a elegir' });
const send = async (page: Page, text: string) => {
  await dialog(page).getByLabel('Tu respuesta', { exact: true }).fill(text);
  await dialog(page).getByRole('button', { name: 'Enviar respuesta', exact: true }).click();
};
async function tabTo(page: Page, target: Locator) {
  for (let i = 0; i < 70; i++) {
    if (await target.evaluate(element => element === document.activeElement)) return;
    await page.keyboard.press('Tab');
  }
  await expect(target).toBeFocused();
}
async function pauseClock(page: Page) {
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
}

test.beforeEach(async ({ page }) => {
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    return ['127.0.0.1', 'localhost'].includes(url.hostname) ? route.continue() : route.abort('internetdisconnected');
  });
});

test('timeout, reintento con cuota y respuesta tardía sin modificar resultados', async ({ page }) => {
  await page.goto(`${harness}&assistant=late`);
  await ensureResults(page);
  const results = await page.getByRole('button', { name: /Ver detalle de/ }).allTextContents();
  await pauseClock(page);
  await launcher(page).click();
  await send(page, 'pareja');
  await page.clock.runFor(15000);
  await expect(dialog(page).getByRole('alert')).toContainText('15 segundos');
  await expect(dialog(page).getByText('Hasta 1.000 caracteres · 1/20 envíos.')).toBeVisible();
  await dialog(page).getByRole('button', { name: 'Reintentar respuesta (consume 1 envío)', exact: true }).click();
  await page.clock.runFor(1000); // The first interpreter resolves during the second turn.
  await expect(dialog(page).getByRole('status').first()).toHaveText('Preparando tu respuesta…');
  await expect(dialog(page).getByLabel('Conversación').locator('li')).toHaveCount(2);
  await page.keyboard.press('Escape');
  await page.clock.runFor(20000);
  expect(await page.getByRole('button', { name: /Ver detalle de/ }).allTextContents()).toEqual(results);
});

test('cerrar, reabrir y reiniciar descarta turnos que ignoran abort', async ({ page }) => {
  await page.goto(`${harness}&assistant=late`);
  await pauseClock(page);
  await launcher(page).click();
  await send(page, 'pareja');
  await page.keyboard.press('Escape');
  await page.clock.runFor(20);
  await expect(launcher(page)).toBeFocused();
  await launcher(page).click();
  await send(page, 'solo');
  await dialog(page).getByRole('button', { name: 'Reiniciar conversación', exact: true }).click();
  await page.clock.runFor(20);
  await expect(dialog(page).getByLabel('Conversación').locator('li')).toHaveCount(0);
  await expect(dialog(page).getByText('Hasta 1.000 caracteres · 0/20 envíos.')).toBeVisible();
  await page.clock.runFor(20000);
  await expect(dialog(page).getByLabel('Conversación').locator('li')).toHaveCount(0);
  await expect(dialog(page).getByRole('heading', { name: 'Ayúdame a elegir', exact: true })).toBeFocused();
});

test('cancelar y reintentar un turno conserva el plan; los fallos no filtran detalles', async ({ page }) => {
  await page.goto(`${harness}&assistant=late`);
  await pauseClock(page);
  await launcher(page).click();
  await send(page, 'pareja');
  await dialog(page).getByRole('button', { name: 'Cancelar turno', exact: true }).click();
  await expect(dialog(page).getByRole('alert')).toContainText('Turno cancelado');
  await dialog(page).getByRole('button', { name: 'Reintentar respuesta (consume 1 envío)', exact: true }).click();
  await expect(dialog(page).getByText('Hasta 1.000 caracteres · 2/20 envíos.')).toBeVisible();
  await page.goto(`${harness}&assistant=reject`);
  await launcher(page).click();
  await send(page, 'pareja');
  await expect(dialog(page).getByRole('alert')).toContainText('No pudimos preparar');
  await expect(page.getByText('private provider details')).toHaveCount(0);
  await expect(dialog(page).getByRole('button', { name: 'Continuar en el formulario', exact: true })).toBeEnabled();
});

test('mensajes vacíos, 1000/1001 caracteres y 20 envíos permiten formulario o reinicio', async ({ page }) => {
  await page.goto(harness);
  await launcher(page).click();
  await send(page, '   ');
  await expect(dialog(page).getByRole('alert')).toContainText('Escribe una respuesta');
  await send(page, 'x'.repeat(1001));
  await expect(dialog(page).getByRole('alert')).toContainText('1.000 caracteres');
  await expect(dialog(page).getByText('Hasta 1.000 caracteres · 0/20 envíos.')).toBeVisible();
  for (let i = 0; i < 20; i++) {
    await send(page, i === 0 ? 'x'.repeat(1000) : 'hola');
    await expect(dialog(page).getByRole('button', { name: 'Cancelar turno', exact: true })).toHaveCount(0);
  }
  await expect(dialog(page).getByRole('button', { name: 'Enviar respuesta', exact: true })).toBeDisabled();
  await expect(dialog(page).getByText('Llegaste a 20 envíos. Reinicia la conversación o continúa en el formulario.')).toBeVisible();
  await dialog(page).getByRole('button', { name: 'Continuar en el formulario', exact: true }).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Dale forma a tu plan' })).toBeFocused();
  await launcher(page).click();
  await dialog(page).getByRole('button', { name: 'Reiniciar conversación', exact: true }).click();
  await expect(dialog(page).getByText('Hasta 1.000 caracteres · 0/20 envíos.')).toBeVisible();
});

test('el texto adulto deriva al control nativo sin fabricar autorización', async ({ page }) => {
  await page.goto(harness);
  await launcher(page).click();
  await send(page, 'intimidad');
  await expect(dialog(page).getByRole('button', { name: 'Enviar respuesta', exact: true })).toBeEnabled();
  await expect(dialog(page).getByLabel('Intención', { exact: true })).not.toHaveValue('adult');
  await dialog(page).getByRole('button', { name: 'Ir a los controles de autorización', exact: true }).click();
  await dialog(page).getByLabel('Intención', { exact: true }).selectOption('adult');
  await expect(dialog(page).getByLabel('Confirmo que todas las personas tienen 18 años o más')).not.toBeChecked();
  await dialog(page).getByRole('button', { name: 'Revisar propuesta', exact: true }).click();
  await expect(dialog(page).getByRole('button', { name: 'Mostrar resultados', exact: true })).toBeDisabled();
});

test('la guía y su alternativa nativa aplican un borrador sin conexión', async ({ page, context }) => {
  await page.goto(harness);
  await context.setOffline(true);
  await launcher(page).click();
  await send(page, 'pareja');
  await expect(dialog(page).getByRole('button', { name: 'Enviar respuesta', exact: true })).toBeEnabled();
  await expect(dialog(page).getByText('Guía local · Respuestas predefinidas. Sin envío externo.')).toBeVisible();
  await dialog(page).getByRole('button', { name: 'Continuar en el formulario', exact: true }).click();
  await expect(page.getByLabel('Compañía', { exact: true })).toHaveValue('pareja');
  await launcher(page).click();
  await dialog(page).getByRole('button', { name: 'Revisar propuesta', exact: true }).click();
  await dialog(page).getByRole('button', { name: 'Mostrar resultados', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Opciones para tu plan' })).toBeFocused();
  await page.getByRole('button', { name: /Ver detalle de/ }).first().click();
  await expect(page.getByRole('button', { name: 'Volver a las opciones', exact: true })).toBeVisible();
});

test('nueva búsqueda y recarga descartan conversación y acceso previo', async ({ page }) => {
  await page.goto(`${harness}&assistant=late`);
  await ensureResults(page);
  await pauseClock(page);
  await launcher(page).click();
  await send(page, 'pareja');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Nueva búsqueda', exact: true }).click();
  await page.clock.runFor(20000);
  await expect(page.getByLabel('Tengo 18 años o más', { exact: true })).not.toBeChecked();
  await launcher(page).click();
  await page.getByLabel('Tengo 18 años o más', { exact: true }).focus();
  await page.keyboard.press('Space');
  await expect(dialog(page).getByLabel('Conversación').locator('li')).toHaveCount(0);
  await expect(dialog(page).getByText('Hasta 1.000 caracteres · 0/20 envíos.')).toBeVisible();
  await page.reload();
  await launcher(page).click();
  await expect(dialog(page).getByLabel('Conversación').locator('li')).toHaveCount(0);
});

test('apertura, envío, revisión, cierre y Results se completan con teclado', async ({ page }) => {
  await page.goto(harness);
  await launcher(page).focus();
  await page.keyboard.press('Enter');
  await expect(dialog(page).getByRole('heading', { name: 'Ayúdame a elegir', exact: true })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog(page).getByRole('button', { name: 'Continuar en el formulario', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog(page).getByRole('button', { name: 'Cerrar asistente', exact: true })).toBeFocused();
  await tabTo(page, dialog(page).getByLabel('Tu respuesta', { exact: true }));
  await page.keyboard.type('comer');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(dialog(page).getByRole('button', { name: 'Enviar respuesta', exact: true })).toBeEnabled();
  await page.keyboard.press('Escape');
  await expect(launcher(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await tabTo(page, dialog(page).getByRole('button', { name: 'Revisar propuesta', exact: true }));
  await page.keyboard.press('Enter');
  await expect(dialog(page).getByRole('heading', { name: 'Revisa antes de buscar', exact: true })).toBeFocused();
  await tabTo(page, dialog(page).getByRole('button', { name: 'Mostrar resultados', exact: true }));
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Opciones para tu plan' })).toBeFocused();
});

for (const zoom of [1, 2]) {
  test(`diálogo a 320 px efectivos, zoom ${zoom * 100}% y viewport reducido`, async ({ page }) => {
    await page.setViewportSize({ width: 320 * zoom, height: 640 * zoom });
    await page.goto(harness);
    if (zoom === 2) await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
    await launcher(page).click();
    expect(await dialog(page).evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    await page.setViewportSize({ width: 320 * zoom, height: 360 * zoom });
    await dialog(page).getByLabel('Tu respuesta', { exact: true }).fill('edad');
    await dialog(page).getByRole('button', { name: 'Enviar respuesta', exact: true }).click();
    await expect(dialog(page).getByRole('button', { name: 'Ir al control de edades', exact: true })).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Continuar en el formulario', exact: true }).scrollIntoViewIfNeeded();
    const bounds = await dialog(page).boundingBox();
    expect(bounds!.y).toBeGreaterThanOrEqual(0);
    expect(bounds!.height).toBeLessThanOrEqual(360 * zoom);
    await page.keyboard.press('Escape');
    await expect(launcher(page)).toBeFocused();
  });
}
