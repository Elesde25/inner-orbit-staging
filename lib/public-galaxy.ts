export const publicGalaxyThemes = {
  violet: { label: 'Violet nebula', wash: '#34196c' },
  indigo: { label: 'Indigo starlight', wash: '#123f85' },
  rose: { label: 'Rose dawn', wash: '#902d56' },
} as const;

export type PublicGalaxyTheme = keyof typeof publicGalaxyThemes;

export function isPublicGalaxyTheme(value: unknown): value is PublicGalaxyTheme {
  return typeof value === 'string' && Object.hasOwn(publicGalaxyThemes, value);
}
