import assert from 'node:assert/strict';
import { CHART_TRANSFER_MAX_BYTES, createChartTransfer, parseChartTransfer } from '../observatory/src/lib/chart-transfer.ts';

const input = { name: 'Maya', date: '1994-06-21', time: '14:32', timeKnown: true,
  placeId: 'london', lat: 51.5074, lon: -0.1278, tz: 'Europe/London', tzOffset: 0 };
const chart = { name: 'Maya', utcMs: 772210320000, placeLabel: 'London, United Kingdom',
  houseSystem: 'placidus', aspectOrbPercent: 100, ascLon: 12, mcLon: 280,
  cusps: Array.from({ length: 12 }, (_, index) => index * 30 + 12),
  aspects: [{ a: 0, b: 1, type: 'sextile', orb: 1.2 }],
  planets: Array.from({ length: 10 }, (_, index) => ({ name: `Planet ${index}`, lon: index * 30, house: index + 1 })) };
const calculate = () => ({ ...chart, placeLabel: 'recalculated place' });
const exported = createChartTransfer(chart, input, true);
const nameless = createChartTransfer(chart, input, false, true);
assert.equal(nameless.sourceInput.name, '');
assert.equal(nameless.chart.name, '');
assert.equal(nameless.demo, false);
assert.equal(input.name, 'Maya');
assert.equal(chart.name, 'Maya');
assert.deepEqual(parseChartTransfer(JSON.stringify(nameless), () => ({ ...chart, name: '' })).input.name, '');
const opened = parseChartTransfer(JSON.stringify(exported), calculate);
assert.deepEqual(opened.input, input);
assert.equal(opened.demo, true);
assert.equal(opened.chart.placeLabel, chart.placeLabel);
assert.throws(() => parseChartTransfer('{bad', calculate), /valid JSON/);
assert.throws(() => parseChartTransfer('x'.repeat(CHART_TRANSFER_MAX_BYTES + 1), calculate), /too large/);
assert.throws(() => parseChartTransfer(JSON.stringify({ ...exported, schema: 'other' }), calculate), /not a supported/);
assert.throws(() => parseChartTransfer(JSON.stringify({ ...exported, sourceInput: undefined }), calculate), /birth inputs/);
assert.throws(() => parseChartTransfer(JSON.stringify({ ...exported, chart: { ...chart, utcMs: chart.utcMs + 1 } }), calculate), /does not match/);
assert.throws(() => parseChartTransfer(JSON.stringify({ ...exported, chart: { ...chart, planets: chart.planets.map((planet, index) => index ? planet : { ...planet, lon: 2 }) } }), calculate), /does not match/);
assert.throws(() => parseChartTransfer(JSON.stringify({ ...exported, chart: { ...chart, cusps: chart.cusps.map((cusp, index) => index ? cusp : cusp + 2) } }), calculate), /does not match/);
assert.throws(() => parseChartTransfer(JSON.stringify({ ...exported, chart: { ...chart, houseSystem: 'equal' } }), calculate), /does not match/);
assert.throws(() => parseChartTransfer(JSON.stringify({ ...exported, chart: { ...chart, aspects: [{ ...chart.aspects[0], orb: 3 }] } }), calculate), /does not match/);
assert.throws(() => parseChartTransfer(JSON.stringify({ ...exported, chart: { ...chart, aspectOrbPercent: 150 } }), calculate), /does not match/);
console.log('Observatory chart transfer rejects malformed and inconsistent files.');
