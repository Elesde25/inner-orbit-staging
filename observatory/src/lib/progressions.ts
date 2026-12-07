import { bodyLongitude } from "./astro";

const TROPICAL_YEAR_DAYS = 365.2425;

export function secondaryProgressedUtc(natalUtcMs: number, targetUtcMs: number): number {
  if (!Number.isFinite(natalUtcMs) || !Number.isFinite(targetUtcMs) || targetUtcMs < natalUtcMs) {
    throw new Error("Choose a valid date on or after birth.");
  }
  return natalUtcMs + (targetUtcMs - natalUtcMs) / TROPICAL_YEAR_DAYS;
}

export function secondaryProgressedLongitudes(natalUtcMs: number, targetUtcMs: number, bodies: string[]) {
  const progressedUtcMs = secondaryProgressedUtc(natalUtcMs, targetUtcMs);
  return {
    progressedUtcMs,
    positions: bodies.map(body => ({ body, longitude: bodyLongitude(body, progressedUtcMs) })),
  };
}
