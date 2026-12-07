const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../public/journey.js'),'utf8');
const start=source.indexOf('const pathSkies='),geometryStart=source.indexOf('function pathGeometry(',start),end=source.indexOf('function constellationSVG(',geometryStart);
assert.ok(start>=0&&geometryStart>start&&end>geometryStart,'Journey constellation definitions must remain available');
const scope={window:{}};
vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../public/sacred-geometry.js'),'utf8'),scope);
vm.createContext(scope);
vm.runInContext(`${source.slice(start,geometryStart)}\n${source.slice(geometryStart,end)}\nthis.testPathSkies=pathSkies;this.testPathGeometry=pathGeometry;`,scope);
const entries=Object.entries(scope.testPathSkies);
const appSource = fs.readFileSync(require('node:path').join(__dirname, '../public/app.js'), 'utf8');
const universeSource = fs.readFileSync(require('node:path').join(__dirname, '../public/universe.js'), 'utf8');
const definition = appSource.match(/^const paths=.*$/m)?.[0];
const additions = universeSource.match(/^ const additions=.*$/m)?.[0];
assert.ok(definition && additions, 'Both live Journey activity inventories must remain available');
vm.runInContext(`${definition}
 ${additions}
 this.testPaths = { ...paths, ...Object.fromEntries(
  Object.entries(additions).map(([id, [, , names, steps]]) => [id, { names, steps }])
 ) };`, scope);
assert.deepEqual(Object.keys(scope.testPaths).sort(), Object.keys(scope.testPathSkies).sort());
const activityTitles = new Set();
for (const [id, path] of Object.entries(scope.testPaths)) {
 assert.equal(path.names.length, 5, id + ' needs five navigable labels');
 assert.equal(path.steps.length, 5, id + ' needs five activities');
 for (const [title, action] of path.steps) {
  assert.ok(title.trim() && action.trim(), id + ' has an empty activity');
  activityTitles.add(title);
 }
}
assert.equal(activityTitles.size, 35, 'Journey needs 35 distinct activities');

assert.equal(entries.length,7,'all seven growth paths must have a constellation');
assert.equal(new Set(entries.map(([,sky])=>sky.shape)).size,7,'each path must have a distinct shape name');
assert.equal(new Set(entries.map(([id])=>scope.testPathGeometry(id))).size,7,'each path must have distinct geometry');
for(const [id,sky] of entries){
 assert.equal(sky.points.length,5,`${id} must contain five milestones`);
 assert.ok(sky.edges.length>=4,`${id} must connect its milestones`);
 for(const [a,b] of sky.edges)assert.ok(a>=0&&a<5&&b>=0&&b<5&&a!==b,`${id} has invalid connection ${a}-${b}`);
}
console.log('PASS: seven unique constellations, 35 real activities, and valid path connections.');
