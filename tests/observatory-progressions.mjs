import assert from 'node:assert/strict';
import { computeChart } from '../observatory/src/lib/astro.ts';
import { secondaryProgressedLongitudes, secondaryProgressedUtc } from '../observatory/src/lib/progressions.ts';

const input = { name: 'Maya', date: '1994-06-21', time: '14:32', timeKnown: true,
  placeId: 'london', lat: 51.5074, lon: -0.1278, tz: 'Europe/London', tzOffset: 0 };
const chart = computeChart(input);
const target = Date.parse('2026-11-27T12:00:00Z');
const bodies = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
const reference = [120.887313, 315.599284, 101.998887, 164.234111, 74.020821,
  215.474846, 341.642809, 294.089472, 291.711806, 235.322660];
const result = secondaryProgressedLongitudes(chart.utcMs, target, bodies);
assert(Math.abs(result.progressedUtcMs - Date.parse('1994-07-23T23:59:33.931Z')) < 1000);
for (let index = 0; index < bodies.length; index++) {
  const actual = result.positions[index].longitude;
  const error = Math.abs(((actual - reference[index] + 540) % 360) - 180);
  assert(error < 1 / 60, `${bodies[index]} differs from Swiss Ephemeris by ${error.toFixed(6)}°`);
}
assert.equal(secondaryProgressedUtc(chart.utcMs, chart.utcMs), chart.utcMs);
assert.throws(() => secondaryProgressedUtc(chart.utcMs, chart.utcMs - 1), /on or after birth/);
assert.throws(() => secondaryProgressedUtc(NaN, target), /valid date/);
console.log('Secondary progressed longitudes match independent Swiss Ephemeris fixture.');
