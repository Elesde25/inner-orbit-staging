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
assert.equal(entries.length,7,'all seven growth paths must have a constellation');
assert.equal(new Set(entries.map(([,sky])=>sky.shape)).size,7,'each path must have a distinct shape name');
assert.equal(new Set(entries.map(([id])=>scope.testPathGeometry(id))).size,7,'each path must have distinct geometry');
for(const [id,sky] of entries){
 assert.equal(sky.points.length,5,`${id} must contain five milestones`);
 assert.ok(sky.edges.length>=4,`${id} must connect its milestones`);
 for(const [a,b] of sky.edges)assert.ok(a>=0&&a<5&&b>=0&&b<5&&a!==b,`${id} has invalid connection ${a}-${b}`);
}
console.log('PASS: seven unique constellations, five milestones each, and valid path connections.');
