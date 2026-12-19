import { ensureResults } from './preferences-helper';
import { expect, test, type Page } from '@playwright/test';

async function enter(page: Page) {
  await page.goto('/');
  await page.getByLabel('Tengo 18 años o más', { exact: true }).check();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
}
async function fitsScreen(page: Page) {
  const dimensions = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, viewportWidth: innerWidth, viewportHeight: innerHeight }));
  expect(dimensions.width).toBeLessThanOrEqual(dimensions.viewportWidth);
  expect(dimensions.height).toBeLessThanOrEqual(dimensions.viewportHeight);
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 1366, height: 768 }, { width: 1024, height: 768 }, { width: 390, height: 844 }, { width: 320, height: 740 }]) {
  test(`preferencias cortas y opcionales a ${viewport.width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize(viewport);
    const external: string[] = [];
    const origin = new URL(testInfo.project.use.baseURL!).origin;
    page.on('request', request => { if (!request.url().startsWith(origin) && /^https?:/.test(request.url())) external.push(request.url()); });
    await enter(page);
    await page.getByLabel('Compañía', { exact: true }).selectOption('solo');
    await expect(page.getByLabel('Tu edad', { exact: true })).toHaveAttribute('type', 'number');
    await expect(page.getByLabel('Edad de la persona menor')).toHaveCount(0);
    await fitsScreen(page);
    await page.screenshot({ path: testInfo.outputPath(`wizard-${viewport.width}-1.png`) });
    await page.getByRole('button', { name: 'Siguiente', exact: true }).click();
    await page.getByRole('button', { name: 'Sí, quiero elegir', exact: true }).click();
    await page.getByLabel('Cuándo', { exact: true }).selectOption('pick');
    await page.getByLabel('Fecha del plan', { exact: true }).fill('2027-01-17');
    await fitsScreen(page);
    await page.getByRole('button', { name: 'Siguiente', exact: true }).click();
    await page.getByLabel('Hora exacta (opcional)', { exact: true }).fill('19:00');
    await fitsScreen(page);
    await page.screenshot({ path: testInfo.outputPath(`wizard-${viewport.width}-2.png`) });
    await page.getByRole('button', { name: 'Atrás', exact: true }).click();
    await page.getByRole('button', { name: 'Aún no lo sé', exact: true }).click();
    await page.getByRole('button', { name: 'Siguiente', exact: true }).click();
    await fitsScreen(page);
    await page.screenshot({ path: testInfo.outputPath(`wizard-${viewport.width}-3.png`) });
    await page.getByRole('button', { name: 'Siguiente', exact: true }).click();
    await fitsScreen(page);
    await page.screenshot({ path: testInfo.outputPath(`wizard-${viewport.width}-4.png`) });
    await page.getByRole('button', { name: 'Siguiente', exact: true }).click();
    await fitsScreen(page);
    await page.screenshot({ path: testInfo.outputPath(`wizard-${viewport.width}-5.png`) });
    await page.getByRole('button', { name: 'Buscar opciones', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Opciones para tu plan', exact: true })).toBeFocused();
    await expect(page.getByRole('navigation', { name: 'Progreso de tu plan' }).locator('li')).toHaveCount(3);
    await expect(page.getByText('Paso 3 de 3 · Resultados', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Buscar opciones', exact: true })).toHaveCount(0);
    await expect(page.locator('.summary')).toContainText('Edad no indicada');
    await expect(page.locator('.summary')).toContainText('Sin fecha fija');
    await expect(page.locator('.summary')).toContainText('Sin límite de tiempo');
    await ensureResults(page);
    await expect(page.locator('.experience-card').first()).toBeVisible();
    const photo = page.locator('.experience-card img').first();
    await expect(photo).toBeVisible();
    await expect.poll(() => photo.evaluate(element => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    expect((await page.locator('.experience-card').first().boundingBox())!.height).toBeLessThan(500);
    await page.screenshot({ path: testInfo.outputPath(`cards-${viewport.width}.png`), fullPage: true });
    expect(external).toEqual([]);
    await page.getByRole('button', { name: /Ver detalle de/ }).first().click();
    await expect(page.getByText('Edad mínima de acceso', { exact: true })).toBeVisible();
    await expect(page.locator('.experience-facts')).toContainText('Duración orientativa:');
  });
}

test('atrás conserva respuestas y solo los grupos pueden indicar rangos de edad', async ({ page }) => {
  await enter(page);
  await page.getByLabel('Compañía', { exact: true }).selectOption('solo');
  await page.getByLabel('Tu edad', { exact: true }).fill('31');
  await page.getByRole('button', { name: 'Siguiente', exact: true }).click();
  await page.getByRole('button', { name: 'Sí, quiero elegir', exact: true }).click();
  await page.getByLabel('Cuándo', { exact: true }).selectOption('tomorrow');
  await page.getByRole('button', { name: 'Atrás', exact: true }).click();
  await expect(page.getByLabel('Tu edad', { exact: true })).toHaveValue('31');
  await page.getByLabel('Compañía', { exact: true }).selectOption('familia');
  await expect(page.getByLabel('Tu edad', { exact: true })).toHaveCount(0);
  await page.getByLabel('Tamaño del grupo (incluyéndote)', { exact: true }).fill('4');
  await page.getByText('Edades del grupo', { exact: false }).click();
  await expect(page.getByLabel('Edad de la persona menor')).toBeVisible();
  await page.getByRole('button', { name: 'Siguiente', exact: true }).click();
  await expect(page.getByLabel('Cuándo', { exact: true })).toHaveValue('tomorrow');
  await page.getByRole('button', { name: 'Buscar opciones', exact: true }).click();
  await expect(page.locator('.summary')).toContainText('En familia');
  await expect(page.locator('.summary')).toContainText('Edad no indicada');
});

test('pedir solo lo imprescindible y saltar el resto no crea filtros ocultos', async ({ page }) => {
  await enter(page);
  await page.getByRole('button', { name: 'Siguiente', exact: true }).click();
  await expect(page.getByRole('alert')).toBeFocused();
  await expect(page.getByRole('alert')).toContainText('Compañía');
  await page.getByLabel('Compañía', { exact: true }).selectOption('solo');
  await page.getByRole('button', { name: 'Buscar opciones', exact: true }).click();
  await expect(page.locator('.summary')).toContainText('Sin fecha fija');
  await expect(page.locator('.summary')).toContainText('Sin límite de tiempo');
  await expect(page.locator('.summary')).toContainText('Variedad');
});

test('edades colectivas y selección de tipo siguen siendo utilizables sin scroll a 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await enter(page);
  await page.getByLabel('Compañía', { exact: true }).selectOption('familia');
  await page.getByLabel('Tamaño del grupo (incluyéndote)', { exact: true }).fill('4');
  await page.getByText('Edades del grupo', { exact: false }).click();
  await fitsScreen(page);
  await page.getByLabel('Edad de la persona menor', { exact: true }).fill('8');
  await page.getByLabel('Edad de la persona mayor', { exact: true }).fill('40');
  for (let index = 0; index < 4; index++) await page.getByRole('button', { name: 'Siguiente', exact: true }).click();
  await page.getByLabel('Tipo de experiencia', { exact: true }).selectOption('all');
  await fitsScreen(page);
});
