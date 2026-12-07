#!/usr/bin/env node
// A scope router, not a background fetcher. Use the existing authorized Notion
// connector with these exact page URLs; keep full tracker text out of prompts.
const notion = id => `https://app.notion.com/p/${id}`;
export const sources = {
  hq: {title:'Project HQ', url:notion('41e87759731b81789c7fc4f1d50c8208'), take:'Current focus, source hierarchy and relevant child links'},
  design: {title:'Design decisions & product direction', url:notion('41e87759731b814e80b3f51361752843'), take:'Established direction and relevant feature decisions only'},
  checklist: {title:'Master Development Checklist', url:notion('41e87759731b812a9671d02257cf59f0'), take:'Only the named IO item, its acceptance criteria and matching latest checkpoint'},
  art: {title:'Visual References & Art Direction', url:notion('41e87759731b8112bc8dd8dba3091436'), take:'Approved art direction and relevant assets'},
  library: {title:'Celestial Library integration specification', url:notion('41e87759731b819cb754ee12cb6a09ac'), take:'Only affected flows, constraints and evidence'},
  readiness: {title:'Verify platform release readiness', url:notion('41e87759731b81f39d43d5a91e68518c'), take:'Checks relevant to the release surface, not deployment authorization'}
};
const definitions = {
  chart: {match:/\b(?:birth chart|natal chart|observatory|ephemeris|transits?|ascendant|midheaven|houses|io-009|io-036)\b/i, refs:['checklist'], baseline:'/observatory/'},
  library: {match:/\b(?:library|tomes?|book reader|living pages|highlights?)\b/i, refs:['library'], baseline:'/library'},
  alchemy: {match:/\b(?:alchemy|alchemical|great work)\b/i, refs:['checklist'], baseline:'/alchemy'},
  journal: {match:/\b(?:journal|field notes|io-027)\b/i, refs:['checklist'], baseline:'/library'},
  unity: {match:/\b(?:threads of unity|traditions|io-019)\b/i, refs:['checklist'], baseline:'/library'},
  sponsors: {match:/\b(?:sponsors?|sponsorship|donors?|donations?|support solar system|io-035)\b/i, refs:['checklist'], baseline:'/alchemy'},
  guides: {match:/\b(?:spirit guides?|featured guides?|guide directory|guide profile|io-034)\b/i, refs:['checklist'], baseline:'/alchemy'},
  social: {match:/\b(?:commons|forum|sharing|milestone|profile|avatars?|starlight aura|io-032|io-033)\b/i, refs:['checklist'], baseline:'/alchemy'},
  home: {match:/\b(?:home ?page|discover|soul hub|threshold|navigation)\b/i, refs:['art'], baseline:'/#discover'},
  release: {match:/\b(?:release readiness|publication|io-037)\b/i, refs:['readiness'], baseline:'/#discover'}
};
const visual = /\b(?:design|style|styling|visual|layout|background|portrait|artwork|hero|branding|typography|restyle|palette)\b/i;
export function planContext(task, explicitAreas = [], includeArt = false) {
  for (const area of explicitAreas) if (!definitions[area]) throw new Error('Unknown area: ' + area);
  const inferred = Object.keys(definitions).filter(area => definitions[area].match.test(task));
  const areas = [...new Set(explicitAreas.length ? explicitAreas : inferred)];
  const ids = [...new Set(task.match(/\bIO-\d{3}\b/gi)?.map(id => id.toUpperCase()) ?? [])];
  const keys = new Set(['hq','design',...areas.flatMap(area => definitions[area].refs)]);
  if (ids.length) keys.add('checklist');
  if (includeArt || visual.test(task)) keys.add('art');
  return {
    areas, ids, needsExactScope: !areas.length && !ids.length,
    references: [...keys].map(key => ({key, ...sources[key]})),
    compareAgainst: [...new Set(areas.map(area => definitions[area].baseline))]
  };
}
if (process.argv[1] && import.meta.url === new URL(process.argv[1], 'file:').href) {
  const words = [], areas = []; let wantArt = false;
  const args = process.argv.slice(2);
  try {
    for (let i=0; i<args.length; i++) {
      if (args[i] === '--area') areas.push(args[++i] || '');
      else if (args[i] === '--art') wantArt = true;
      else if (args[i].startsWith('--')) throw new Error('Unknown option: ' + args[i]);
      else words.push(args[i]);
    }
    if (!words.length && !areas.length) throw new Error('Provide a task or --area ' + Object.keys(definitions).join('|'));
    console.log(JSON.stringify(planContext(words.join(' '), areas, wantArt), null, 2));
  } catch (err) { console.error(err.message); process.exitCode = 1; }
}
