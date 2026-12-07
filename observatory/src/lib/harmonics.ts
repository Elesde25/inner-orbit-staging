import { norm360 } from "./astro";

export function harmonicLongitude(longitude: number, harmonic: number): number {
  if (!Number.isFinite(longitude) || !Number.isInteger(harmonic) || harmonic < 2 || harmonic > 12) {
    throw new Error("Choose a harmonic from 2 through 12 and a valid longitude.");
  }
  return norm360(longitude * harmonic);
}
