const TRADITIONAL_RULERS = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"] as const;

function parseCivilDate(value: string) {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!parts) throw new Error("Choose a complete calendar date.");
  const [year, month, day] = parts.slice(1).map(Number);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day)
    throw new Error("Choose an existing calendar date.");
  return { year, month, day };
}

function anniversary(year: number, month: number, day: number) {
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toISOString().slice(0, 10);
}

export function annualProfection(birthDate: string, asOfDate: string, ascLongitude: number | null) {
  const birth = parseCivilDate(birthDate);
  const asOf = parseCivilDate(asOfDate);
  if (asOfDate < birthDate) throw new Error("Choose a date on or after birth.");
  let age = asOf.year - birth.year;
  if (asOfDate < anniversary(asOf.year, birth.month, birth.day)) age--;
  const house = age % 12 + 1;
  const sign = ascLongitude === null ? null : (Math.floor((((ascLongitude % 360) + 360) % 360) / 30) + age) % 12;
  return {
    age, house, sign, ruler: sign === null ? null : TRADITIONAL_RULERS[sign],
    starts: anniversary(birth.year + age, birth.month, birth.day),
    ends: anniversary(birth.year + age + 1, birth.month, birth.day),
  };
}
