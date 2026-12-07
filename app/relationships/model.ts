import { ASPECTS, type ChartData, type PlanetView } from '../../observatory/src/lib/astro';

export const ORB = 6;
export type Tone = 'ease' | 'friction' | 'mixed';
const story: Record<string, { title: string; lens: string }> = {
  sun: { title: 'identity', lens: 'how each person feels seen for who they are' },
  moon: { title: 'emotional needs', lens: 'the kinds of reassurance and comfort each person needs' },
  mercury: { title: 'communication', lens: 'how you listen, explain things, and make decisions together' },
  venus: { title: 'affection', lens: 'how you express appreciation, closeness, and enjoyment' },
  mars: { title: 'drive', lens: 'how you take initiative and respond to disagreement' },
  jupiter: { title: 'growth', lens: 'where you encourage each other to take chances or think bigger' },
  saturn: { title: 'boundaries', lens: 'how you handle responsibility, expectations, and limits' },
  uranus: { title: 'independence', lens: 'how you balance personal freedom with shared routines' },
  neptune: { title: 'ideals', lens: 'where imagination connects you and where assumptions need checking' },
  pluto: { title: 'intensity', lens: 'how you handle vulnerability, control, and change' },
};
const pairs: Record<string,string> = {
 'moon:sun': 'Notice whether one person’s way of showing up gives the other room to feel what they feel.',
 'mercury:moon': 'Notice whether putting a feeling into words brings you closer or makes the other person feel analyzed.',
 'mars:venus': 'Notice how one person’s pace and directness fit with the other person’s way of building closeness.',
 'moon:saturn': 'Notice when structure feels reassuring and when it starts to feel like a rule about what someone is allowed to feel.',
 'mercury:mercury': 'Compare how much time each of you needs to talk through something before deciding.',
 'moon:moon': 'Compare what each of you needs after a difficult day: company, space, reassurance, or something else.',
 'venus:venus': 'Compare what makes each of you feel appreciated, rather than assuming the same gesture works for both.',
 'mars:mars': 'Compare how you each want to tackle problems and what helps you de-escalate.',
};
export function compareCharts(first: ChartData, second: ChartData) {
  const allowed = (chart: ChartData) => chart.planets.filter(p => chart.timeKnown || (p.id !== 'moon' && !p.signUncertain));
  const results: {a: PlanetView; b: PlanetView; tone: Tone; name: string; angle: number; separation: number; orb: number; title: string; note: string; emphasis: number}[] = [];
  for (const a of allowed(first)) for (const b of allowed(second)) {
    const raw = Math.abs(a.lon - b.lon);
    const separation = Math.min(raw, 360 - raw);
    for (const aspect of ASPECTS) {
      if (aspect.type === 'quincunx') continue;
      const orb = Math.abs(separation - aspect.angle);
      if (orb > ORB) continue;
      const tone: Tone = aspect.type === 'conj' ? 'mixed' : aspect.type === 'square' || aspect.type === 'opp' ? 'friction' : 'ease';
      const left = story[a.id], right = story[b.id], key = [a.id,b.id].sort().join(':');
      const lead = aspect.type === 'trine' ? 'This is traditionally read as flow between these themes.' :
        aspect.type === 'sextile' ? 'This is traditionally read as an opportunity you can develop.' :
        aspect.type === 'square' ? 'This is traditionally read as friction when both needs press at once.' :
        aspect.type === 'opp' ? 'This is traditionally read as a pull between two different approaches.' :
        'A conjunction intensifies both themes; the closeness can help or feel overwhelming.';
      const lens = a.id === b.id ? left.lens : `${left.lens} alongside ${right.lens}`;
      results.push({ a,b,tone,name:aspect.name,angle:aspect.angle,separation,orb,
        title:a.id===b.id ? left.title : `${left.title} and ${right.title}`,
        note:`${lead} ${pairs[key] ?? 'Pay attention to ' + lens + '.'}`,
        emphasis: (a.index < 5 || b.index < 5) ? 0 : 1,
      });
    }
  }
  return results.sort((a,b) => a.emphasis-b.emphasis || a.orb-b.orb || a.a.index-b.a.index || a.b.index-b.b.index);
}
