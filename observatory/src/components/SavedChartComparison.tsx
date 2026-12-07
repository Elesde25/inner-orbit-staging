import { useMemo, useState } from "react";
import { computeChart, SIGNS, type ChartData, type ChartInput } from "../lib/astro";
import type { SavedChart } from "../lib/collections";

type Placement = { name: string; longitude: number };
type Aspect = { aPlanet: string; bPlanet: string; name: string; orb: number };
type RelationshipModel = {
  synastry: (first: { planets: Placement[] }, second: { planets: Placement[] }) => Aspect[];
  composite: (first: { planets: Placement[] }, second: { planets: Placement[] }) => { points: Placement[] };
};

function label(longitude: number) {
  const sign = Math.floor(longitude / 30) % 12;
  const degree = (longitude % 30).toFixed(1);
  return `${SIGNS[sign].glyph} ${degree}° ${SIGNS[sign].name}`;
}

export default function SavedChartComparison({ chart, input, saved }: {
  chart: ChartData; input: ChartInput | null; saved: SavedChart[];
}) {
  const [selectedId, setSelectedId] = useState("");
  const choices = saved.filter(item => !input || JSON.stringify(item.input) !== JSON.stringify(input));
  const comparison = useMemo(() => {
    const selected = choices.find(item => item.id === selectedId);
    if (!selected) return null;
    try {
      const model = (window as Window & { RelationshipModel?: RelationshipModel }).RelationshipModel;
      if (!model) throw new Error("Relationship calculations are unavailable.");
      const other = computeChart(selected.input);
      const first = { planets: chart.planets.map(planet => ({ name: planet.name, longitude: planet.lon })) };
      const second = { planets: other.planets.map(planet => ({ name: planet.name, longitude: planet.lon })) };
      return { selected, aspects: model.synastry(first, second), composite: model.composite(first, second).points };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Saved chart could not be compared." };
    }
  }, [chart, choices, selectedId]);

  return <section className="rounded-lg border border-gold-700/25 bg-void-900/50 p-3" aria-labelledby="saved-comparison-heading">
    <h3 id="saved-comparison-heading" className="font-display text-[16px] text-ink-100">Compare saved charts</h3>
    <p className="mt-1 text-[11px] leading-relaxed text-ink-400">Compare this chart with another saved on this browser. Birth details stay here; no data is shared.</p>
    {choices.length === 0 ? <p className="mt-2 text-[11px] text-ink-500">Save another chart to compare two skies.</p> : <>
      <label htmlFor="saved-comparison-choice" className="mt-3 block text-[11px] text-ink-300">Second chart</label>
      <select id="saved-comparison-choice" className="field mt-1" value={selectedId} onChange={event => setSelectedId(event.target.value)}>
        <option value="">Choose a saved chart</option>
        {choices.map(item => <option key={item.id} value={item.id}>{item.input.name || "Unnamed chart"} · {item.input.date}</option>)}
      </select>
    </>}
    {comparison && ("error" in comparison ? <p className="mt-2 text-[11px] text-square" role="alert">{comparison.error}</p> : <div className="mt-3 space-y-3" aria-live="polite">
      <div>
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-300">Closest synastry aspects · 6° orb</h4>
        {comparison.aspects.length ? <ul className="mt-1 space-y-1 text-[11px] text-ink-300">
          {comparison.aspects.slice(0, 8).map((aspect, index) => <li key={`${aspect.aPlanet}-${aspect.bPlanet}-${aspect.name}-${index}`}>
            {chart.name} {aspect.aPlanet} {aspect.name.toLowerCase()} {comparison.selected.input.name || "second chart"} {aspect.bPlanet} · {aspect.orb.toFixed(1)}° orb
          </li>)}
        </ul> : <p className="mt-1 text-[11px] text-ink-500">No major aspects within 6°.</p>}
      </div>
      <div>
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-300">Composite planetary midpoints</h4>
        <ul className="mt-1 grid grid-cols-1 gap-1 text-[11px] text-ink-300 sm:grid-cols-2">
          {comparison.composite.map(point => <li key={point.name}>{point.name} · {label(point.longitude)}</li>)}
        </ul>
      </div>
      <p className="text-[10px] leading-relaxed text-ink-500">Geometric comparison for reflection, not a compatibility score or prediction. Composite points omit houses and angles. This comparison uses five major aspects and a fixed 6° orb.</p>
    </div>)}
  </section>;
}
