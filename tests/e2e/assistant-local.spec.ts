import { expect, test } from '@playwright/test';

const harness = (process.env.PARCHEA_TEST_HARNESS_URL ?? 'http://127.0.0.1:4174') + '/tests/e2e/harness.html';
test('el launcher solicita el gate nativo antes de conversar', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Ayúdame a elegir', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText('Confirma que tienes 18 años o más en la entrada para usar la guía.')).toBeVisible();
  await page.getByLabel('Tengo 18 años o más', { exact: true }).check();
  await expect(page.getByRole('dialog', { name: 'Ayúdame a elegir' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Ayúdame a elegir', exact: true })).toBeFocused();
});

test('guía predefinida, borrador provisional, corrección y cancelación sin aplicar', async ({ page }) => {
  await page.goto(`${harness}?fixture=comparison&search=standard`);
  await page.getByRole('button', { name: 'Ayúdame a elegir', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('Guía local · Respuestas predefinidas. Sin envío externo.')).toBeVisible();
  await dialog.getByLabel('Tu respuesta', { exact: true }).fill('30 mil');
  await dialog.getByRole('button', { name: 'Enviar respuesta', exact: true }).click();
  await expect(dialog.getByText('Elige un presupuesto por persona:', { exact: false })).toBeVisible();
  await dialog.getByLabel('Tu respuesta', { exact: true }).fill('gratis');
  await dialog.getByRole('button', { name: 'Enviar respuesta', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Enviar respuesta', exact: true })).toBeEnabled();
  await dialog.getByRole('button', { name: 'Revisar propuesta', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Mostrar resultados', exact: true })).toBeEnabled();
  await dialog.getByRole('button', { name: 'Corregir plan', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Revisar propuesta', exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Revisar propuesta', exact: true }).click();
  await dialog.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await expect(page.getByText('Sin tope definido', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Ayúdame a elegir', exact: true }).click();
  await expect(dialog.getByText('Solo gratis', { exact: true })).toBeVisible();
});

for (const fixture of ['comparison', 'empty']) {
  test(`confirma y entrega resultados existentes fuera del diálogo: ${fixture}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    let externalRequests = 0;
    page.on('request', request => { if (!new URL(request.url()).hostname.match(/^(127\.0\.0\.1|localhost)$/)) externalRequests++; });
    await page.goto(`${harness}?fixture=${fixture}&search=standard`);
    await page.getByRole('button', { name: 'Ayúdame a elegir', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
    await page.keyboard.press('Shift+Tab');
    expect(await dialog.evaluate(element => element.contains(document.activeElement))).toBe(true);
    await dialog.getByRole('button', { name: 'Revisar propuesta', exact: true }).click();
    await dialog.getByRole('button', { name: 'Mostrar resultados', exact: true }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Opciones para tu plan' })).toBeFocused();
    await expect(page.getByText('Resultados actualizados con tu plan.', { exact: true })).toBeVisible();
    if (fixture === 'comparison') await expect(page.getByRole('button', { name: /Ver detalle de/ }).first()).toBeVisible();
    expect(externalRequests).toBe(0);
  });
}

test('la revisión inválida no habilita confirmación', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Tengo 18 años o más', { exact: true }).check();
  await page.getByRole('button', { name: 'Ayúdame a elegir', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Revisar propuesta', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Mostrar resultados', exact: true })).toBeDisabled();
});
