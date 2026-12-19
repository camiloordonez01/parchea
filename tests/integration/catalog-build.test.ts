import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { normalizeCatalog } from '../../src/catalog/normalize';
import { catalogCSV, catalogMetadata, catalogRows } from '../fixtures/catalog';

describe('catalog preparation command', () => {
  it('generates exactly the shared normalized snapshot, reproducibly', () => {
    const temp = mkdtempSync(join(tmpdir(), 'parchea-catalog-'));
    try {
      const output = join(temp, 'catalog.json');
      execFileSync(process.execPath, ['scripts/build-catalog.mjs', catalogMetadata.source, output]);
      const first = readFileSync(output, 'utf8');
      expect(JSON.parse(first)).toEqual(normalizeCatalog(catalogRows, catalogMetadata));
      expect(first).toBe(readFileSync('src/catalog/generated/catalog.json', 'utf8'));
      execFileSync(process.execPath, ['scripts/build-catalog.mjs', catalogMetadata.source, output]);
      expect(readFileSync(output, 'utf8')).toBe(first);
    } finally { rmSync(temp, { recursive: true, force: true }); }
  });
  it.each(['invalid-row', 'lost-row', 'malformed-csv'])('fails preparation for a temporary %s source without overwriting output', variant => {
    const temp = mkdtempSync(join(tmpdir(), 'parchea-invalid-'));
    try {
      const source = join(temp, 'invalid.csv'), output = join(temp, 'catalog.json');
      const csv = variant === 'invalid-row' ? catalogCSV.replace('"CT01"', '"CT02"')
        : variant === 'lost-row' ? catalogCSV.split('\n').filter(line => !line.startsWith('"CT01"')).join('\n')
        : 'id,title\n"broken';
      writeFileSync(source, csv); writeFileSync(output, 'previous-valid-output');
      const result = spawnSync(process.execPath, ['scripts/build-catalog.mjs', source, output], { encoding: 'utf8' });
      expect(result.status).toBe(1);
      expect(result.stderr).not.toBe('');
      expect(readFileSync(output, 'utf8')).toBe('previous-valid-output');
    } finally { rmSync(temp, { recursive: true, force: true }); }
  });
});
