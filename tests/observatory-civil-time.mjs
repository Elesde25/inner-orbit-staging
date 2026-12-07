import assert from 'node:assert/strict';
import { computeChart } from '../observatory/src/lib/astro.ts';
import { normalizeChart } from '../observatory/src/lib/model.ts';

const input = {
  name: 'Synthetic chart', lat: -31.55, lon: 159.08,
  placeId: 'custom', timeKnown: true, tzOffset: 0, tz: 'Australia/Lord_Howe',
};
const cases = [
  { date: '2024-04-07', time: '01:45', utc: '2024-04-06T14:45:00.000Z', note: /occurred twice.*earlier occurrence/ },
  { date: '2024-10-06', time: '02:15', utc: '2024-10-05T15:45:00.000Z', note: /did not exist.*moved forward/ },
  { date: '2024-04-07', time: '01:30', tz: 'America/New_York', utc: '2024-04-07T05:30:00.000Z' },
  { date: '2024-11-03', time: '01:30', tz: 'America/New_York', utc: '2024-11-03T05:30:00.000Z', note: /occurred twice/ },
  { date: '1974-01-06', time: '02:30', tz: 'America/New_York', utc: '1974-01-06T07:30:00.000Z', note: /did not exist/ },
  { date: '1890-01-01', time: '12:00', tz: 'Europe/Paris', utc: '1890-01-01T11:50:39.000Z' },
];
for (const { utc, note, ...fixture } of cases) {
  const chart = computeChart({ ...input, ...fixture });
  assert.equal(new Date(chart.utcMs).toISOString(), utc, fixture.date + ' ' + fixture.time);
  if (note) assert.match(chart.timeNotes.join(' '), note);
  else assert.deepEqual(chart.timeNotes, []);
}

const unknown = computeChart({ ...input, date: '2024-04-07', time: '', timeKnown: false });
assert.equal(new Date(unknown.utcMs).toISOString(), '2024-04-07T01:30:00.000Z');
assert.match(unknown.timeLabel, /assumed/);
assert.equal(normalizeChart(unknown).reliability.angles, false);
assert.equal(normalizeChart(unknown).reliability.houses, false);

for (const time of ['25:00', '24:00', '12:60']) {
  assert.throws(() => computeChart({ ...input, date: '2024-04-07', time }), /Enter a time of birth/);
}
console.log('Observatory civil time handles half-hour and one-hour clock changes, historical seconds, and unknown birth time.');
