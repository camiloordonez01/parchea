/** Parse only real ISO civil dates with an explicit offset, independently of host TZ. */
export function parseInstant(value: string): number | null {
  const match = /^(\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d)(?:\.\d{1,3})?(Z|([+-])([01]\d|2[0-3]):([0-5]\d))$/.exec(value);
  if (match === null) return null;
  const instant = Date.parse(value);
  if (!Number.isFinite(instant)) return null;
  const offset = match[2] === 'Z' ? 0 : (match[3] === '+' ? 1 : -1) * (Number(match[4]) * 60 + Number(match[5]));
  return new Date(instant + offset * 60000).toISOString().slice(0, 19) === match[1] ? instant : null;
}
