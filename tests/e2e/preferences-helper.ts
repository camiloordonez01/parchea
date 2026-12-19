import { expect, type Locator, type Page } from '@playwright/test';

export async function ensureResults(page: Page) {
  const search = page.getByRole('button', { name: 'Buscar opciones', exact: true });
  if (await search.isVisible()) await search.click();
  await expect(page.getByRole('heading', { name: 'Opciones para tu plan', exact: true })).toBeVisible();
}

const questions: Record<string, number> = {
  'Compañía': 0, 'Tamaño del grupo (incluyéndote)': 0, 'Tu edad': 0, 'Edad de la persona menor': 0, 'Edad de la persona mayor': 0,
  'Cuándo': 1, 'Fecha del plan': 1, 'Franja del día': 1, 'Hora exacta (opcional)': 1,
  'Intención': 2, 'Podemos empezar por…': 2, 'Rama adulta': 2, 'Confirmo que todas las personas tienen 18 años o más': 2,
  'Presupuesto por persona': 3, 'Tiempo disponible': 3,
  'Sin alcohol': 4, 'Acceso sin escalones': 4, 'Bajo techo': 4, 'Tipo de experiencia': 4,
};
export async function preferenceField(page: Page, label: string): Promise<Locator> {
  const target = questions[label];
  const progress = page.locator('.wizard-progress');
  if (target !== undefined && await progress.isVisible()) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const current = await progress.locator('[aria-current=step]').evaluate(item => Array.from(item.parentElement!.children).indexOf(item));
      if (current === target) break;
      await page.getByRole('button', { name: current < target ? 'Siguiente' : 'Atrás', exact: true }).click();
    }
    if (target === 0) {
      const groupAge = label === 'Edad de la persona menor' || label === 'Edad de la persona mayor';
      if (groupAge && !await page.getByLabel(label, { exact: true }).isVisible()) await page.getByRole('button', { name: /Edades del grupo/ }).click();
      if (!groupAge && !await page.getByLabel(label, { exact: true }).isVisible() && await page.getByRole('button', { name: 'Atrás', exact: true }).isVisible()) await page.getByRole('button', { name: 'Atrás', exact: true }).click();
    }
    if (target === 1) {
      const clockField = label === 'Franja del día' || label === 'Hora exacta (opcional)';
      if (!clockField && await page.getByLabel('Franja del día', { exact: true }).isVisible()) await page.getByRole('button', { name: 'Atrás', exact: true }).click();
      if (await page.getByRole('button', { name: 'Sí, quiero elegir', exact: true }).isVisible()) await page.getByRole('button', { name: 'Sí, quiero elegir', exact: true }).click();
      if (clockField && !await page.getByLabel(label, { exact: true }).isVisible()) await page.getByRole('button', { name: 'Siguiente', exact: true }).click();
    }
  }
  const control = page.getByLabel(label, { exact: true });
  if (!await control.isVisible()) {
    const disclosure = page.locator('details').filter({ has: control });
    if (await disclosure.count()) await disclosure.locator('summary').click();
  }
  return control;
}
export async function selectPreference(page: Page, label: string, value: string) { await (await preferenceField(page, label)).selectOption(value); }
export async function fillPreference(page: Page, label: string, value: string) { await (await preferenceField(page, label)).fill(value); }
export async function checkPreference(page: Page, label: string) { await (await preferenceField(page, label)).check(); }
export async function focusPreference(page: Page, label: string) { await (await preferenceField(page, label)).focus(); }
