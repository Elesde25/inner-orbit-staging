import assert from 'node:assert/strict';
import { ASPECT_MAP, computeChart, validateChartInput } from '../observatory/src/lib/astro.ts';
import { normalizeChart } from '../observatory/src/lib/model.ts';

const input = { name: 'Maya', date: '1994-06-21', time: '14:32', timeKnown: true,
  placeId: 'london', lat: 51.5074, lon: -0.1278, tz: 'Europe/London', tzOffset: 0 };
const charts = [50, 75, 100, 125, 150].map(aspectOrbPercent => computeChart({ ...input, aspectOrbPercent }));
assert.deepEqual(charts.map(chart => chart.aspects.length), [5, 12, 15, 19, 22]);
assert.deepEqual(charts[2].aspects, computeChart(input).aspects);
for (const chart of charts) {
  assert.deepEqual(chart.planets.map(planet => planet.lon), charts[2].planets.map(planet => planet.lon));
  assert.equal(normalizeChart(chart).issues.length, 0);
  for (const aspect of chart.aspects) {
    assert(aspect.orb <= ASPECT_MAP[aspect.type].orb * chart.aspectOrbPercent / 100 + 1e-8);
  }
}
assert.match(validateChartInput({ ...input, aspectOrbPercent: 175 }), /supported aspect orb width/);
console.log('Observatory natal aspect orb controls preserve planets and scale aspect thresholds.');
