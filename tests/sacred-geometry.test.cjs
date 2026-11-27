const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const geometrySource = fs.readFileSync('public/sacred-geometry.js', 'utf8');
const context = { window: {} };
vm.runInNewContext(geometrySource, context);
const geometry = context.window.SacredGeometry;
const points = geometry.goldenSpiralPath(0, 0, 1, 2).match(/-?[\d.]+/g).map(Number);
const radiusAt = index => Math.hypot(points[index * 2], points[index * 2 + 1]);
const quarterTurn = 30;
assert.ok(Math.abs(radiusAt(quarterTurn) / radiusAt(0) - geometry.phi) < 0.002,
  'golden spiral radius must multiply by phi every quarter turn');

const vesica = geometry.vesicaMarkup(300, 300, 112);
assert.match(vesica, /<circle cx="244" cy="300" r="112"\/><circle cx="356" cy="300" r="112"/,
  'vesica must use two equal circles with center separation equal to radius');
assert.match(geometry.ornament('golden'), /sacred-golden-spiral/);
assert.match(geometry.ornament('vesica'), /sacred-vesica/);
assert.equal(geometry.ornament('none'), '');

const journey = fs.readFileSync('public/journey.js', 'utf8');
assert.match(journey, /goldenSpiralPath\(500,350/,
  'Journey must use golden spiral as a visible sky reference');
assert.match(journey, /vesicaMarkup\(50,47\.5,29\)/,
  'connection constellation must use the vesica relationship motif');

const starforge = fs.readFileSync('public/starforge.js', 'utf8');
assert.match(starforge, /SacredGeometry\.ornament\(c\.sacredOrnament\)/,
  'Starforge must render the optional selected geometry ornament');

const realmTravel = fs.readFileSync('public/realm-travel.js', 'utf8');
assert.match(realmTravel, /vesicaMarkup\(300,300,112\)/,
  'Connections arrival must use the Vesica relationship motif');
const app = fs.readFileSync('public/app.js', 'utf8');
assert.match(app, /relationship-vesica/,
  'Connections experience must include its quiet Vesica motif');

const threshold = fs.readFileSync('public/threshold.js', 'utf8');
assert.match(threshold, /portal-harmonics/,
  'sound visualization must include the harmonic geometry ornament');
const libraryDemos = fs.readFileSync('components/celestial-library/components/LivingPages.tsx', 'utf8');
assert.match(libraryDemos, /function GeometrySolids/);
assert.match(libraryDemos, /function FibonacciSpiral/);
console.log('PASS: math accuracy, interactive Library demos, Journey, Connections, Starforge, and sound visualization.');
