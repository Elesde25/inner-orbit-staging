import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {build} from 'esbuild';
import fs from 'node:fs';
const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('drizzle/0000_steep_avengers.sql','utf8'));db.exec(fs.readFileSync('drizzle/0002_library_accounts.sql','utf8'));
class Statement{constructor(sql,values=[]){this.sql=sql;this.values=values}bind(...v){return new Statement(this.sql,v)}async first(){return db.prepare(this.sql).get(...this.values)||null}async all(){return {results:db.prepare(this.sql).all(...this.values)}}async run(){return db.prepare(this.sql).run(...this.values)}}
globalThis.__libraryTestDB={prepare:s=>new Statement(s),batch:async a=>Promise.all(a.map(s=>s.run()))};
const plugin={name:'sqlite-d1',setup(b){b.onResolve({filter:/^cloudflare:workers$/},()=>({path:'test',namespace:'test'}));b.onLoad({filter:/.*/,namespace:'test'},()=>({contents:'export const env={DB:globalThis.__libraryTestDB}'}))}};
for(const [name,path] of [['orbit','app/api/orbit/[...path]/route.ts'],['library','app/api/library/route.ts']])await build({entryPoints:[path],outfile:'/tmp/library-'+name+'-test.mjs',bundle:true,platform:'node',format:'esm',plugins:[plugin]});
const orbit=await import('/tmp/library-orbit-test.mjs'),library=await import('/tmp/library-library-test.mjs');
globalThis.fetch=(url,opts)=>{const req=new Request(url,opts);return (req.url.includes('/api/library')?library:orbit)[req.method](req)};
const base='http://localhost';
async function request(path,method='GET',body,token){const res=await fetch(base+path,{method,headers:{Origin:base,'Content-Type':'application/json',...(token?{Cookie:token}:{})},...(body?{body:JSON.stringify(body)}:{})});return {status:res.status,data:await res.json(),token:res.headers.get('set-cookie')?.split(';')[0]};}
const a=await request('/api/orbit/register','POST',{email:`library-a-${Date.now()}@example.invalid`,password:'Local-testing-only-483!'});assert.equal(a.status,200);
const b=await request('/api/orbit/register','POST',{email:`library-b-${Date.now()}@example.invalid`,password:'Local-testing-only-483!'});assert.equal(b.status,200);
assert.equal((await request('/api/library')).status,401);
const blank={version:2,library:{progress:{},bookmarks:[],notes:{},recent:[],readerPrefs:{fontSize:19,lineSpacing:1.75,theme:'parchment',motionSafe:false},atmosphere:'full',onboardingSeen:true,soulHubRoute:'/#home'},highlights:[],ledger:[]};
let first=await request('/api/library','GET',null,a.token);assert.equal(first.data.revision,0);assert.equal(first.data.userId,a.data.user.id);
const snapshot=structuredClone(blank);snapshot.ledger.push({id:'test-note',title:'Private A',text:'Test only',tags:'',updated:1});snapshot.library.notes['tao:water']={text:'Separate reflection',updated:1};snapshot.highlights.push({id:'test-highlight',bookId:'tao',chapterId:'water',passage:'fixed-id',quote:'Test',start:0,end:4,color:'Gold',note:'',updated:1});
assert.equal((await request('/api/library','PUT',{userId:a.data.user.id,revision:0,snapshot},a.token)).status,200);
assert.equal((await request('/api/library','PUT',{userId:a.data.user.id,revision:0,snapshot:blank},a.token)).status,409);
const restored=await request('/api/library','GET',null,a.token);assert.deepEqual(restored.data.snapshot,snapshot);assert.equal((await request('/api/library','GET',null,b.token)).data.snapshot,null);
assert.equal((await request('/api/library','PUT',{userId:a.data.user.id,revision:1,snapshot},b.token)).status,401);
const csrf=await fetch(base+'/api/library',{method:'PUT',headers:{Origin:'https://wrong.invalid','Content-Type':'application/json',Cookie:a.token},body:JSON.stringify({userId:a.data.user.id,revision:1,snapshot})});assert.equal(csrf.status,403);
const reflected=await request('/api/orbit/journal','POST',{question:'Library reflection',answer:'Test only',context:'/library?book=tao&chapter=water&passage=fixed-id'},a.token);assert.equal(reflected.status,201);assert.equal((await request('/api/orbit/journal','GET',null,b.token)).data.entries.length,0);
assert.equal((await request('/api/library','PUT',{userId:a.data.user.id,revision:1,snapshot:blank},a.token)).status,200);assert.equal((await request('/api/library','GET',null,a.token)).data.snapshot.ledger.length,0);
const staleLogout=await request('/api/orbit/logout','POST',{userId:b.data.user.id},a.token);assert.equal(staleLogout.status,409);assert.equal(staleLogout.token,undefined);assert.equal((await request('/api/library','GET',null,a.token)).status,200);
const logout=await request('/api/orbit/logout','POST',{userId:a.data.user.id},a.token);assert.equal(logout.status,200);assert.equal(logout.token,'io_session=');assert.equal((await request('/api/library','GET',null,a.token)).status,401);
console.log('PASS: account auth, round-trip, all Library record types, isolation, stale logout rejection, CAS conflict, CSRF, journal bridge, deletion and logout. Local preview only.');
