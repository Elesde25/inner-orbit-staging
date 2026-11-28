import assert from 'node:assert/strict';
import { computeChart } from '../observatory/src/lib/astro.ts';
import { normalizeChart } from '../observatory/src/lib/model.ts';

const input = { name: 'Maya', date: '1994-06-21', time: '14:32', timeKnown: true,
  placeId: 'london', lat: 51.5074, lon: -0.1278, tz: 'Europe/London', tzOffset: 0 };
const placidus = computeChart(input);
const equal = computeChart({ ...input, houseSystem: 'equal' });
const whole = computeChart({ ...input, houseSystem: 'whole-sign' });
const wrap = angle => (angle % 360 + 360) % 360;

assert.equal(placidus.houseSystem, 'placidus');
assert.equal(equal.houseSystem, 'equal');
assert.equal(whole.houseSystem, 'whole-sign');
assert.equal(equal.houseNote, undefined);
assert.equal(whole.houseNote, undefined);
for (let index = 0; index < 12; index++) {
  assert(Math.abs(equal.cusps[index] - wrap(equal.ascLon + index * 30)) < 1e-8);
  assert(Math.abs(whole.cusps[index] - wrap(Math.floor(whole.ascLon / 30) * 30 + index * 30)) < 1e-8);
}
assert.deepEqual(equal.planets.map(planet => planet.lon), placidus.planets.map(planet => planet.lon));
assert.deepEqual(whole.planets.map(planet => planet.lon), placidus.planets.map(planet => planet.lon));
assert.equal(normalizeChart(equal).reliability.houses, true);
assert.equal(normalizeChart(whole).reliability.houses, true);

const polar = computeChart({ ...input, lat: 70 });
assert.equal(polar.houseSystem, 'equal');
assert.match(polar.houseNote, /Placidus houses cannot be calculated/);
assert.equal(normalizeChart(polar).reliability.houses, false);
console.log('Observatory Placidus, Equal, and Whole Sign house methods passed.');
