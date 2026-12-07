import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

const dir = await mkdtemp(join(tmpdir(), "io-chart-qa-"));
const sql = new DatabaseSync(":memory:");
const realFetch = globalThis.fetch;
class Stmt {
  constructor(query, args = []) { this.query = query; this.args = args; }
  bind(...args) { return new Stmt(this.query, args); }
  async first() { return sql.prepare(this.query).get(...this.args) ?? null; }
  async all() { return { results: sql.prepare(this.query).all(...this.args) }; }
  async run() { return sql.prepare(this.query).run(...this.args); }
}
try {
  for (const path of ["drizzle/0000_steep_avengers.sql", "drizzle/0003_pretty_swordsman.sql"])
    sql.exec(await readFile(path, "utf8"));
  globalThis.__chartQA = { prepare: q => new Stmt(q), batch: s => Promise.all(s.map(x => x.run())) };
  const bundle = join(dir, "bundle.mjs");
  await build({
    stdin: { contents: `export * as handler from "./app/api/orbit/[...path]/route"; export * from "./observatory/src/lib/account-charts"; export {computeTransitPositions} from "./observatory/src/lib/astro";`, resolveDir: process.cwd() },
    bundle: true, platform: "node", format: "esm", outfile: bundle,
    plugins: [{name:"test-d1",setup(b){b.onResolve({filter:/^cloudflare:workers$/},()=>({path:"test",namespace:"test"}));b.onLoad({filter:/.*/,namespace:"test"},()=>({contents:"export const env={DB:globalThis.__chartQA};"}));}}],
  });
  const {handler,saveAccountChart,loadAccountCharts,removeAccountChart,computeTransitPositions,ACCOUNT_CHARTS_KEY} = await import(pathToFileURL(bundle).href);
  const site = "http://127.0.0.1:4181";
  let cookie = "";
  globalThis.fetch = async (path, options={}) => {
    const method = options.method ?? "GET", headers = new Headers(options.headers);
    if (cookie) headers.set("Cookie", cookie);
    if (method !== "GET") headers.set("Origin", site);
    return handler[method](new Request(site+path,{...options,method,headers}));
  };
  async function authenticate(email, mode="register") {
    const r = await fetch("/api/orbit/"+mode, {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password:"test-only-strong-pass"})});
    assert.equal(r.status,200);
    cookie = r.headers.get("set-cookie").split(";")[0];
    return (await r.json()).user.id;
  }
  const fakeChart={name:"Sample",date:"2000-01-01",time:"12:00",timeKnown:true,placeId:"test",lat:40,lon:-105,tz:"America/Denver",tzOffset:-7,houseSystem:"placidus",aspectOrbPercent:100};
  const alice = await authenticate("chart-alice@example.test");
  assert.deepEqual(await loadAccountCharts(alice),[]);
  assert.equal((await saveAccountChart(alice,fakeChart,false,"Test City")).changed,true);
  assert.equal((await saveAccountChart(alice,fakeChart,false,"Test City")).changed,false);
  const { snapshot } = await (await fetch("/api/orbit/data")).json();
  assert.equal(snapshot.preferences.sync.birthChart,false,"explicit chart save must not enable broader sync");
  assert.deepEqual(Object.keys(snapshot.records),[ACCOUNT_CHARTS_KEY]);
  const [saved] = await loadAccountCharts(alice);
  assert.equal(saved.input.name,"Sample");
  assert.equal(saved.placeLabel,"Test City");
  cookie="";
  assert.equal((await fetch("/api/orbit/session").then(r=>r.json())).user,null);
  const bob = await authenticate("chart-bob@example.test");
  assert.deepEqual(await loadAccountCharts(bob),[]);
  cookie="";
  assert.equal(await authenticate("chart-alice@example.test","login"),alice);
  assert.equal((await loadAccountCharts(alice))[0].id,saved.id);
  await removeAccountChart(alice,saved.id);
  assert.deepEqual(await loadAccountCharts(alice),[]);

  // Independent real-sky sanity checks through the same calculation used by the UI.
  // USNO seasons for 2024 and 2026: https://aa.usno.navy.mil/data/Earth_Seasons
  const separation = (a,b) => Math.abs(((a-b+540)%360)-180);
  for(const [iso,expected] of [["2024-03-20T03:06Z",0],["2024-06-20T20:51Z",90],["2026-03-20T14:46Z",0],["2026-06-21T08:24Z",90]]) {
    const sun=computeTransitPositions(Date.parse(iso)).find(p=>p.name==="Sun");
    const error=separation(sun.lon,expected)*60;
    assert.ok(error<1, `Solar longitude at ${iso} differs by ${error.toFixed(3)} arcmin`);
    console.log(`Reference Sun: ${iso}, ${error.toFixed(3)} arcmin from ${expected}°.`);
  }
  // NASA April 2024 eclipse, ecliptic conjunction 18:20:46.8 UT:
  // https://eclipse.gsfc.nasa.gov/SEhistory/SEplot/SE2024Apr08T.pdf
  const eclipse=computeTransitPositions(Date.parse("2024-04-08T18:20:46.800Z"));
  const eclipseError=separation(eclipse.find(p=>p.name==="Sun").lon,eclipse.find(p=>p.name==="Moon").lon)*60;
  assert.ok(eclipseError<1, `Solar and lunar longitudes differ by ${eclipseError.toFixed(3)} arcmin`);
  console.log(`Reference eclipse: Sun–Moon separation ${eclipseError.toFixed(3)} arcmin.`);
  // Existing Swiss Ephemeris/Moshier fixture from observatory-progressions.mjs,
  // re-used here at the same UTC instant to test all ten positions in Transits.
  const swissReference = [120.887313, 315.599284, 101.998887, 164.234111, 74.020821, 215.474846, 341.642809, 294.089472, 291.711806, 235.322660];
  const swiss = computeTransitPositions(Date.parse("1994-07-23T23:59:33.931Z"));
  const maxError=Math.max(...swiss.map((body,i)=>separation(body.lon,swissReference[i])*60));
  assert.ok(maxError < 1, `Ten-body fixture differs by up to ${maxError.toFixed(3)} arcmin`);
  console.log(`Swiss reference: largest of ten longitude differences ${maxError.toFixed(3)} arcmin.`);
  console.log("PASS: account save, duplicate, private reload, existing account login, account deletion of chart, and real-sky reference checks.");
} finally {
  globalThis.fetch = realFetch;
  sql.close();
  await rm(dir,{recursive:true,force:true});
}
