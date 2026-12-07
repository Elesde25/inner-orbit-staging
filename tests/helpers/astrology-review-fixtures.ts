import { computeChart, type ChartInput } from '../../observatory/src/lib/astro';

const inputs: Array<{ id: string; note: string; input: ChartInput }> = [
  {
    id: 'london-known-time',
    note: 'Northern mid-latitude, known time, DST in effect (Europe/London). Used by the Maya demo.',
    input: { name: 'Maya', date: '1994-06-21', time: '14:32', timeKnown: true, placeId: 'london', lat: 51.5074, lon: -0.1278, tz: 'Europe/London', tzOffset: 0 },
  },
  {
    id: 'sydney-southern',
    note: 'Southern hemisphere, known time, used by the Theo demo.',
    input: { name: 'Theo', date: '1988-11-05', time: '09:15', timeKnown: true, placeId: 'sydney', lat: -33.8688, lon: 151.2093, tz: 'Australia/Sydney', tzOffset: 0 },
  },
  {
    id: 'new-york-noon',
    note: 'Western hemisphere, noon birth, used by the June demo.',
    input: { name: 'June', date: '2000-01-01', time: '12:00', timeKnown: true, placeId: 'new-york', lat: 40.7128, lon: -74.006, tz: 'America/New_York', tzOffset: 0 },
  },
  {
    id: 'tromso-high-latitude',
    note: 'High latitude (69.65°N), winter solstice, tests Placidus fallback and house cusps.',
    input: { name: 'High Latitude', date: '1990-12-21', time: '12:00', timeKnown: true, placeId: 'custom', lat: 69.6492, lon: 18.9553, tz: 'Europe/Oslo', tzOffset: 0 },
  },
  {
    id: 'london-unknown-time',
    note: 'Known date and place, unknown birth time (noon assumed), tests withheld ascendant/houses.',
    input: { name: 'Unknown Time', date: '1994-06-21', time: '12:00', timeKnown: false, placeId: 'london', lat: 51.5074, lon: -0.1278, tz: 'Europe/London', tzOffset: 0 },
  },
];

export const charts = inputs.map(({ id, note, input }) => ({
  id,
  note,
  input,
  chart: computeChart(input),
}));
