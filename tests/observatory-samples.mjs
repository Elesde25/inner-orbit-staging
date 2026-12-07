import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SIGNS } from '../observatory/src/lib/astro';
import { loadSamples } from '../observatory/src/lib/samples';

const expected = [
  ['Lana Del Rey', '1985-06-21T20:47:00.000Z', 'Cancer', 'Leo', 'Scorpio', 'Rodden A'],
  ['Leonardo DiCaprio', '1974-11-11T10:47:00.000Z', 'Scorpio', 'Libra', 'Libra', 'Rodden AA'],
  ['Donald Glover', '1983-09-25T12:56:00.000Z', 'Libra', 'Taurus', 'Virgo', 'Rodden AA'],
];

const samples = loadSamples();
assert.deepEqual(samples.map(({ meta, chart }) => [
  chart.name,
  new Date(chart.utcMs).toISOString(),
  SIGNS[chart.planets[0].sign].name,
  SIGNS[chart.planets[1].sign].name,
  SIGNS[Math.floor(chart.ascLon / 30)].name,
  meta.note.match(/\((Rodden A+)\)$/)?.[1],
]), expected);

const servedChart = readFileSync('public/observatory/index.html', 'utf8');
for (const [name] of expected) assert.ok(servedChart.includes(name), `Missing ${name} in the served chart`);
assert.ok(!servedChart.includes('Late-autumn chart'), 'The served chart still contains the retired presets');
