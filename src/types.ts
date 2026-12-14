export const UNITS = ['metric', 'imperial'] as const;
export type Units = (typeof UNITS)[number];

export function isUnits(value: string): value is Units {
  return (UNITS as readonly string[]).includes(value);
}
