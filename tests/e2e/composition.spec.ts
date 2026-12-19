import { expect, test } from '@playwright/test';

test('production composition shows the declared demo context and makes no external requests', async ({ page }, testInfo) => {
  const external: string[] = [];
  page.on('request', request => { if (!request.url().startsWith(String(testInfo.project.use.baseURL))) external.push(request.url()); });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Parchea' })).toBeVisible();
  await expect(page.getByText('Cartago · Demo')).toBeVisible();
  await expect(page.locator('time')).toHaveAttribute('datetime', '2027-01-16T18:00:00-05:00');
  await expect(page.getByText(/Catálogo ilustrativo/)).toBeVisible();
  expect(external).toEqual([]);
});

test('the local harness accepts only closed fixture/context keys', async ({ page }, testInfo) => {
  const origin = testInfo.config.metadata.harnessBaseURL as string;
  await page.goto(`${origin}/tests/e2e/harness.html?fixture=empty&context=seconds`);
  await expect(page.locator('#root')).toHaveAttribute('data-catalog-size', '0');
  await expect(page.locator('time')).toHaveAttribute('datetime', '2027-01-16T18:00:37-05:00');
  await page.goto(`${origin}/tests/e2e/harness.html?fixture=base&context=next-day`);
  await expect(page.locator('#root')).toHaveAttribute('data-catalog-size', '22');
  await expect(page.locator('time')).toHaveAttribute('datetime', '2027-01-17T09:00:00-05:00');
  await page.goto(`${origin}/tests/e2e/harness.html?fixture=__proto__`);
  await expect(page.getByText('Fixture o contexto de prueba desconocido.')).toBeVisible();
});

test('production never exposes the harness or a fixture selector', async ({ page, request }) => {
  const response = await request.get('/tests/e2e/harness.html');
  expect(await response.text()).not.toContain('/tests/e2e/harness.tsx');
  await page.goto('/?fixture=empty&context=seconds');
  await expect(page.locator('time')).toHaveAttribute('datetime', '2027-01-16T18:00:00-05:00');
  await expect(page.locator('#root')).not.toHaveAttribute('data-catalog-size');
  await expect(page.getByRole('combobox')).toHaveCount(0);
});
