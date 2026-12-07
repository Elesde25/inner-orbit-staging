import assert from 'node:assert/strict';
import { computeChart } from '../observatory/src/lib/astro.ts';
import { harmonicLongitude } from '../observatory/src/lib/harmonics.ts';

assert.equal(harmonicLongitude(0, 5), 0);
assert.equal(harmonicLongitude(72, 5), 0);
assert.equal(harmonicLongitude(144, 5), 0);
assert.equal(harmonicLongitude(23, 7), 161);
assert.equal(harmonicLongitude(359, 9), 351);
assert.throws(() => harmonicLongitude(42, 1), /2 through 12/);
assert.throws(() => harmonicLongitude(42, 13), /2 through 12/);
assert.throws(() => harmonicLongitude(Infinity, 5), /valid longitude/);

const chart = computeChart({ name: 'Maya', date: '1994-06-21', time: '14:32', timeKnown: true,
  placeId: 'london', lat: 51.5074, lon: -0.1278, tz: 'Europe/London', tzOffset: 0 });
const natal = chart.planets.map(planet => planet.lon);
const fifth = natal.map(longitude => harmonicLongitude(longitude, 5));
for (let index = 0; index < natal.length; index++) {
  assert(Math.abs(fifth[index] - (((natal[index] * 5) % 360) + 360) % 360) < 1e-8);
}
assert.deepEqual(chart.planets.map(planet => planet.lon), natal);
console.log('Harmonic mapping, boundaries, and natal immutability passed.');
