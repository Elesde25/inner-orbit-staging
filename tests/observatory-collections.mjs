import assert from 'node:assert/strict';
import { CHART_KEY_PREFIX, loadSavedCharts, removeChart, saveChart } from '../observatory/src/lib/collections.ts';

const values = new Map([['unrelated-user-data', 'preserve me']]);
const storage = {
  get length() { return values.size; },
  key(index) { return [...values.keys()][index] ?? null; },
  getItem(key) { return values.get(key) ?? null; },
  setItem(key, value) { values.set(key, String(value)); },
  removeItem(key) { values.delete(key); },
};
const input = { name: 'Maya', date: '1994-06-21', time: '14:32', timeKnown: true,
  placeId: 'london', lat: 51.5074, lon: -0.1278, tz: 'Europe/London', tzOffset: 0 };
assert.equal(saveChart(storage, input, false, 'London, United Kingdom'), 'saved');
assert.equal(saveChart(storage, input, false), 'duplicate');
assert.equal(loadSavedCharts(storage).length, 1);
const first = loadSavedCharts(storage)[0];
assert.deepEqual(first.input, input);
assert.equal(first.placeLabel, 'London, United Kingdom');
assert.equal(first.demo, false);
for (let index = 1; index < 11; index++) assert.equal(saveChart(storage, { ...input, name: `Maya ${index}` }, false), 'saved');
const malformedKey = CHART_KEY_PREFIX + '00000000-0000-0000-0000-000000000000';
storage.setItem(malformedKey, '{broken');
assert.equal(saveChart(storage, { ...input, name: 'Extra' }, false), 'full');
assert.equal(storage.getItem(malformedKey), '{broken');
removeChart(storage, first.id);
assert.equal(saveChart(storage, { ...input, name: 'Extra' }, false), 'saved');
assert.equal(storage.getItem('unrelated-user-data'), 'preserve me');
assert.equal(storage.getItem(malformedKey), '{broken');
assert.equal(loadSavedCharts(storage).length, 11);
console.log('Observatory chart collection preserves unrelated and malformed records, limits entries, and rejects duplicates.');
