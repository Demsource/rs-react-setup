export function parsePositiveInt(value: string | undefined): number | null {
  return value && /^[1-9]\d*$/u.test(value) ? Number(value) : null;
}
