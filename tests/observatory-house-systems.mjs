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

// Swiss Ephemeris 2.10.03, swe.houses(julian UT, latitude, east-positive longitude, method).
const references = [
  { input, utc: '1994-06-21T13:32:00.000Z', asc: 195.774352, mc: 110.706807,
    cusps: {
      placidus: [195.774352,221.443558,253.383830,290.706807,325.732686,353.919683,15.774352,41.443558,73.383830,110.706807,145.732686,173.919683],
      equal: [195.774352,225.774352,255.774352,285.774352,315.774352,345.774352,15.774352,45.774352,75.774352,105.774352,135.774352,165.774352],
      'whole-sign': [180,210,240,270,300,330,0,30,60,90,120,150],
    } },
  { input: { ...input, date: '2001-03-15', time: '08:15', lat: -33.8688, lon: 151.2093, tz: 'Australia/Sydney', placeId: 'custom' },
    utc: '2001-03-14T21:15:00.000Z', asc: 10.552616, mc: 281.505634,
    cusps: {
      placidus: [10.552616,38.325437,69.020314,101.505634,133.903647,164.071838,190.552616,218.325437,249.020314,281.505634,313.903647,344.071838],
      equal: [10.552616,40.552616,70.552616,100.552616,130.552616,160.552616,190.552616,220.552616,250.552616,280.552616,310.552616,340.552616],
      'whole-sign': [0,30,60,90,120,150,180,210,240,270,300,330],
    } },
];
const angularError = (actual, expected) => Math.abs(((actual - expected + 540) % 360) - 180);
for (const reference of references) for (const method of ['placidus', 'equal', 'whole-sign']) {
  const result = computeChart({ ...reference.input, houseSystem: method });
  assert.equal(new Date(result.utcMs).toISOString(), reference.utc);
  assert(angularError(result.ascLon, reference.asc) < 1 / 60, `${method} Ascendant exceeds one arcminute`);
  assert(angularError(result.mcLon, reference.mc) < 1 / 60, `${method} Midheaven exceeds one arcminute`);
  for (let index = 0; index < 12; index++) {
    assert(angularError(result.cusps[index], reference.cusps[method][index]) < 1 / 60,
      `${method} cusp ${index + 1} exceeds one arcminute`);
  }
}
console.log('Observatory Placidus, Equal, and Whole Sign house methods passed.');
