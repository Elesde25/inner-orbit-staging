const assert = require('node:assert/strict');
const RelationshipModel = require('../public/relationship-model.js');

const names = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
const referenceAspects = [
  { name: 'Conjunction', angle: 0 },
  { name: 'Sextile', angle: 60 },
  { name: 'Square', angle: 90 },
  { name: 'Trine', angle: 120 },
  { name: 'Opposition', angle: 180 },
];
const normalize = (value) => ((value % 360) + 360) % 360;
const separation = (left, right) => {
  const gap = Math.abs(normalize(left) - normalize(right));
  return Math.min(gap, 360 - gap);
};
function referencePairs(left, right, orb = 6) {
  const results = [];
  for (const first of left) for (const second of right) {
    const distance = separation(first.longitude, second.longitude);
    for (const aspect of referenceAspects) {
      const difference = Math.abs(distance - aspect.angle);
      if (difference <= orb) results.push({ aPlanet: first.name, bPlanet: second.name, name: aspect.name, angle: aspect.angle, orb: difference, separation: distance });
    }
  }
  return results.sort((a, b) => a.orb - b.orb || names.indexOf(a.aPlanet) - names.indexOf(b.aPlanet) || names.indexOf(a.bPlanet) - names.indexOf(b.bPlanet));
}
function vectorMidpoint(left, right) {
  const radians = Math.PI / 180;
  const x = Math.cos(left * radians) + Math.cos(right * radians);
  const y = Math.sin(left * radians) + Math.sin(right * radians);
  return normalize(Math.atan2(y, x) / radians);
}
function chart(changes = {}) {
  return {
    name: 'Private sample',
    dateLabel: '2000-01-01',
    placeLabel: 'Private place',
    planets: names.map((name) => ({ name, longitude: changes[name] ?? 50 })),
  };
}

const first = chart({ Sun: 359.5, Venus: 10, Mars: 180 });
const second = chart({ Moon: 0.5, Mars: 190, Venus: 180 });
const synastry = RelationshipModel.synastry(first, second);
assert.ok(synastry.some((aspect) => aspect.aPlanet === 'Sun' && aspect.bPlanet === 'Moon' && aspect.name === 'Conjunction' && aspect.orb === 1));
assert.ok(synastry.some((aspect) => aspect.aPlanet === 'Venus' && aspect.bPlanet === 'Mars' && aspect.name === 'Opposition' && aspect.orb === 0));
assert.ok(synastry.every((aspect) => !('dateLabel' in aspect) && !('placeLabel' in aspect)));
assert.ok(RelationshipModel.synastry(chart({ Sun: 0 }), chart({ Moon: 54 })).some((aspect) => aspect.aPlanet === 'Sun' && aspect.bPlanet === 'Moon' && aspect.name === 'Sextile' && aspect.orb === 6));
assert.ok(!RelationshipModel.synastry(chart({ Sun: 0 }), chart({ Moon: 53.99 })).some((aspect) => aspect.aPlanet === 'Sun' && aspect.bPlanet === 'Moon' && aspect.name === 'Sextile'));

const composite = RelationshipModel.composite(chart({ Sun: 359 }), chart({ Sun: 1 }));
assert.equal(composite.points.find((point) => point.name === 'Sun').longitude, 0);
assert.equal(RelationshipModel.composite(chart({ Sun: 0 }), chart({ Sun: 180 })).points.find((point) => point.name === 'Sun').longitude, 90);
assert.ok(composite.aspects.every((aspect) => Number.isFinite(aspect.orb)));
assert.deepEqual(Object.keys(composite).sort(), ['aspects', 'points']);

assert.throws(() => RelationshipModel.synastry(chart(), { planets: [] }), /ten unique planetary longitudes/);
assert.throws(() => RelationshipModel.composite(chart({ Sun: 360 }), chart()), /between 0 and 360/);
assert.throws(() => RelationshipModel.synastry(chart({ Sun: '10' }), chart()), /numeric values/);
assert.throws(() => RelationshipModel.synastry(chart(), chart(), { orb: 9 }), /orb must be between 0 and 8/);

let seed = 20261125;
function nextLongitude() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return (seed / 0x100000000) * 360;
}
for (let sample = 0; sample < 128; sample++) {
  const left = chart(Object.fromEntries(names.map((name) => [name, nextLongitude()])));
  const right = chart(Object.fromEntries(names.map((name) => [name, nextLongitude()])));
  const expectedAspects = referencePairs(left.planets, right.planets);
  const actualAspects = RelationshipModel.synastry(left, right);
  assert.deepEqual(actualAspects.map(({ aPlanet, bPlanet, name, angle, orb, separation: distance }) => ({ aPlanet, bPlanet, name, angle, orb, separation: distance })), expectedAspects, 'synastry agrees with independent reference in sample ' + sample);

  const expectedPoints = names.map((name, index) => ({ name, longitude: vectorMidpoint(left.planets[index].longitude, right.planets[index].longitude) }));
  const actualPoints = RelationshipModel.composite(left, right).points;
  for (let index = 0; index < names.length; index++) {
    assert.ok(separation(actualPoints[index].longitude, expectedPoints[index].longitude) < 1e-8, 'composite agrees with vector midpoint in sample ' + sample + ', ' + names[index]);
  }
}
console.log('PASS: relationship aspects match an independent reference across 128 seeded chart pairs; vector midpoints, edge cases and privacy checks pass.');
