import assert from 'node:assert/strict';
import { computeChart, returnBodyLongitude } from '../observatory/src/lib/astro.ts';
import { nextReturnMoment } from '../observatory/src/lib/returns.ts';

const input = { name: 'Maya', date: '1994-06-21', time: '14:32', timeKnown: true,
  placeId: 'london', lat: 51.5074, lon: -0.1278, tz: 'Europe/London', tzOffset: 0 };
const chart = computeChart(input);
const after = Date.parse('2026-11-27T00:00:00Z');
const solar = nextReturnMoment('sun', chart.planets[0].lon, after);
const lunar = nextReturnMoment('moon', chart.planets[1].lon, after);
const angularError = (actual, expected) => Math.abs(((actual - expected + 540) % 360) - 180);
assert(angularError(returnBodyLongitude('sun', solar), chart.planets[0].lon) < 0.001);
assert(angularError(returnBodyLongitude('moon', lunar), chart.planets[1].lon) < 0.001);

// Independent Swiss Ephemeris 2.10.03 Moshier references at the same natal and search instants.
assert(Math.abs(solar - Date.parse('2027-06-21T12:55:18.963Z')) < 120000);
assert(Math.abs(lunar - Date.parse('2026-12-07T22:24:10.873Z')) < 120000);
assert(nextReturnMoment('sun', chart.planets[0].lon, solar + 86400000) > solar + 350 * 86400000);
assert(nextReturnMoment('moon', chart.planets[1].lon, lunar + 86400000) > lunar + 20 * 86400000);
assert.throws(() => nextReturnMoment('sun', chart.planets[0].lon, after, () => 0), /No sun return/);
console.log('Observatory solar and lunar return moments match independent Swiss Ephemeris within two minutes.');
