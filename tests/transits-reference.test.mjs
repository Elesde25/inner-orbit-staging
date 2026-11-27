import assert from "node:assert/strict";
import fs from "node:fs";
import { calculateTransitContacts, computeTransitPositions, norm360, ASPECTS } from "../observatory/src/lib/astro.ts";

const reference = JSON.parse(fs.readFileSync(new URL("./natal-reference.json", import.meta.url), "utf8"));
const utcMs = Date.parse("1997-08-14T12:24:00Z");
const transits = computeTransitPositions(utcMs);
const referencePlanets = transits.map((planet, index) => ({
  index,
  name: planet.name,
  lon: reference.positions[planet.name],
}));

function distance(a, b) {
  const separation = Math.abs(a - b) % 360;
  return separation > 180 ? 360 - separation : separation;
}

for (const transit of transits) {
  const expected = reference.positions[transit.name];
  assert.ok(Math.abs(distance(transit.lon, expected)) * 60 < 1, `${transit.name} exceeds 1 arcminute from Swiss Ephemeris fixture`);
  assert.ok(Number.isFinite(transit.speed), `${transit.name} daily motion is finite`);
}

// Rotate independent Swiss fixture longitudes to exercise every configured aspect against that date.
const offsets = [0, 60, 90, 120, 150, 180, 4, 6, 7, 8];
const natal = referencePlanets.map((planet, index) => ({
  index,
  lon: norm360(planet.lon + offsets[index]),
}));
const actual = calculateTransitContacts(transits, natal, 3);
const expected = [];
for (const transit of referencePlanets) {
  for (const birth of natal) {
    const separation = distance(transit.lon, birth.lon);
    let closest = null;
    for (const aspect of ASPECTS) {
      const orb = Math.abs(separation - aspect.angle);
      if (orb <= 3 && (!closest || orb < closest.orb)) closest = { type: aspect.type, orb };
    }
    if (closest) expected.push({ transitIndex: transit.index, natalIndex: birth.index, ...closest });
  }
}
const key = ({ transitIndex, natalIndex, type }) => `${transitIndex}:${natalIndex}:${type}`;
const actualByKey = new Map(actual.map((contact) => [key(contact), contact]));
const expectedByKey = new Map(expected.map((contact) => [key(contact), contact]));
assert.deepEqual([...actualByKey.keys()].sort(), [...expectedByKey.keys()].sort(), "transit aspects match fixture-derived reference contacts");
for (const [contactKey, contact] of expectedByKey) {
  assert.ok(Math.abs(actualByKey.get(contactKey).orb - contact.orb) * 60 < 1, `${contactKey} orb exceeds 1 arcminute from fixture-derived reference`);
}

console.log("PASS: 10 transit longitudes and fixture-derived aspects match Swiss Ephemeris within 1 arcminute.");
