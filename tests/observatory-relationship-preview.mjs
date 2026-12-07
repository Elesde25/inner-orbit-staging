import assert from 'node:assert/strict';
import legacy from '../public/relationship-model.js';
import { computeChart } from '../observatory/src/lib/astro.ts';
import { parseAccountCharts } from '../observatory/src/lib/account-charts.ts';
import { compareCharts } from '../app/relationships/model.ts';

const base={name:'Chart',time:'11:20',timeKnown:true,placeId:'london',lat:51.51,lon:-.13,tz:'Europe/London',tzOffset:0};
const first=computeChart({...base,date:'1993-04-23'});
const second=computeChart({...base,date:'1991-08-09'});
const actual=compareCharts(first,second);
const existing=legacy.synastry(first,second,{orb:6});
const sort=rows=>rows.map(a=>JSON.stringify(a)).sort();
assert.deepEqual(sort(actual.map(a=>[a.a.name,a.b.name,a.name,a.orb])),sort(existing.map(a=>[a.aPlanet,a.bPlanet,a.name,a.orb])));
assert.deepEqual([...new Set(compareCharts(first, first).map(a=>a.tone))].sort(),['ease','friction','mixed']);
const unknown=computeChart({...base,date:'1993-04-23',timeKnown:false});
assert.ok(compareCharts(unknown,second).every(a=>a.a.id!=='moon'&&!a.a.signUncertain));

const saved={id:'131d814b-bc51-421a-aa49-d8cb2c2b9297',savedAt:'2026-12-05T01:02:00Z',demo:false,input:{...base,date:'1993-04-23'}};
assert.equal(parseAccountCharts(JSON.stringify([saved]))[0].isSelf,undefined);
assert.equal(parseAccountCharts(JSON.stringify([{...saved,isSelf:true}]))[0].isSelf,true);
assert.throws(()=>parseAccountCharts(JSON.stringify([{...saved,isSelf:true,demo:true}])));
assert.throws(()=>parseAccountCharts(JSON.stringify([{...saved,isSelf:true},{...saved,isSelf:true,id:'8a998f86-40cd-4003-a0da-afc66f8ea771'}])));
console.log('Relationship preview matches the existing aspect math, excludes time-sensitive Moon, and rejects ambiguous primary chart state.');
