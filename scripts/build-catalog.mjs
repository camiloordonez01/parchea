import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import { parse } from 'csv-parse/sync';
import { normalizeCatalog } from '../src/catalog/normalize.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = resolve(root, process.argv[2] ?? 'docs/Catalogo_Demo_Cartago.csv');
const output = resolve(root, process.argv[3] ?? 'src/catalog/generated/catalog.json');
try {
  const rows = parse(await readFile(source, 'utf8'), { columns: true, bom: true, skip_empty_lines: true });
  const snapshot = normalizeCatalog(rows, {
    version: 'cartago-demo-v1', city: 'Cartago', dataMode: 'illustrative', source: 'docs/Catalogo_Demo_Cartago.csv',
  });
  const recurring = snapshot.experiences.filter(e => e.kind === 'recurring');
  const count = (scope) => snapshot.experiences.filter(e => e.discoveryScope === scope).length;
  if (snapshot.diagnostics.length || snapshot.experiences.length !== 22 || recurring.length !== 19
    || recurring.filter(e => e.discoveryScope === 'general').length !== 18
    || snapshot.experiences.filter(e => e.kind === 'event').length !== 3
    || count('intimidad') !== 1 || count('coqueteo') !== 1) {
    throw new Error(`Integridad del catálogo base: ${snapshot.experiences.length}/22 registros válidos; diagnósticos: ${JSON.stringify(snapshot.diagnostics)}`);
  }
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
  console.log('Catálogo preparado: 22 registros válidos, cero diagnósticos.');
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
