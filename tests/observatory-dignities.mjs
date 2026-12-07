import assert from 'node:assert/strict';
import { dignitiesOf, dignityOf } from '../observatory/src/lib/model.ts';

// Sign-indexed reference from Astrodienst's table of common traditional essential dignities.
const reference = [
  { domicile: 'mars', detriment: 'venus', exaltation: 'sun', fall: 'saturn' },
  { domicile: 'venus', detriment: 'mars', exaltation: 'moon' },
  { domicile: 'mercury', detriment: 'jupiter' },
  { domicile: 'moon', detriment: 'saturn', exaltation: 'jupiter', fall: 'mars' },
  { domicile: 'sun', detriment: 'saturn' },
  { domicile: 'mercury', detriment: 'jupiter', exaltation: 'mercury', fall: 'venus' },
  { domicile: 'venus', detriment: 'mars', exaltation: 'saturn', fall: 'sun' },
  { domicile: 'mars', detriment: 'venus', fall: 'moon' },
  { domicile: 'jupiter', detriment: 'mercury' },
  { domicile: 'saturn', detriment: 'moon', exaltation: 'mars', fall: 'jupiter' },
  { domicile: 'saturn', detriment: 'sun' },
  { domicile: 'jupiter', detriment: 'mercury', exaltation: 'venus', fall: 'mercury' },
];
const bodies = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'];
for (let sign = 0; sign < 12; sign++) for (const body of bodies) {
  const expected = Object.entries(reference[sign]).filter(([, id]) => id === body).map(([status]) => status).sort();
  assert.deepEqual(dignitiesOf(body, sign).sort(), expected, `${body} in sign ${sign}`);
  assert.equal(dignityOf(body, sign), dignitiesOf(body, sign)[0] ?? null);
}
assert.deepEqual(dignitiesOf('uranus', 0), []);
assert.deepEqual(dignitiesOf('sun', -1), []);
assert.deepEqual(dignitiesOf('moon', 12), []);
assert.deepEqual(dignitiesOf('mars', NaN), []);
assert.deepEqual(dignitiesOf('mercury', 5), ['domicile', 'exaltation']);
console.log('Traditional sign dignities match the 12-sign reference table.');
