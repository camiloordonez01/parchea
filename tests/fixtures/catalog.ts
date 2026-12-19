import { readFileSync } from 'node:fs';
import { parse } from 'csv-parse/sync';
import type { CatalogMetadata } from '../../src/domain/model';

export const catalogMetadata: CatalogMetadata = {
  version: 'cartago-demo-v1', city: 'Cartago', dataMode: 'illustrative', source: 'docs/Catalogo_Demo_Cartago.csv',
};
export const catalogCSV = readFileSync(new URL('../../docs/Catalogo_Demo_Cartago.csv', import.meta.url), 'utf8');
export const parseCatalogCSV = (csv: string): Record<string, string>[] => parse(csv, { columns: true, bom: true, skip_empty_lines: true });
export const catalogRows = parseCatalogCSV(catalogCSV);
export const rawExperience = (patch: Record<string, unknown> = {}): Record<string, unknown> => ({ ...catalogRows[0], ...patch });
