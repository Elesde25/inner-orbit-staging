import { useMemo, useState } from "react";
import { degMinOf, PLANETS, SIGNS, type ChartData, type ChartInput } from "../lib/astro";
import { secondaryProgressedLongitudes } from "../lib/progressions";

function today() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function SecondaryProgressions({ chart, input, demo }: { chart: ChartData; input: ChartInput | null; demo: boolean }) {
  const [targetDate, setTargetDate] = useState(today);
  const result = useMemo(() => {
    if (!input || !/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) return null;
    if (targetDate < input.date) return { error: "Choose a date on or after birth." };
    try {
      const targetUtcMs = Date.parse(`${targetDate}T12:00:00Z`);
      if (!Number.isFinite(targetUtcMs)) throw new Error("Choose a valid date.");
      return secondaryProgressedLongitudes(chart.utcMs, targetUtcMs, PLANETS.map(planet => planet.id));
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Progressions could not be calculated." };
    }
  }, [chart, input, targetDate]);
  if (!input) return null;

  return <details className="rounded-lg border border-gold-700/25 bg-void-900/50 p-3">
    <summary className="cursor-pointer font-display text-[16px] text-ink-100">Secondary progressions</summary>
    <div className="mt-2 space-y-2 text-[11px] leading-relaxed text-ink-300">
      <p>Explore symbolic planetary positions using one day after birth for one year of life.</p>
      <label htmlFor="progressed-target-date" className="block">Date to explore</label>
      <input id="progressed-target-date" type="date" className="field" value={targetDate} min={input.date} onChange={event => setTargetDate(event.target.value)} />
      {result && "error" in result && <p role="alert" className="text-square">{result.error}</p>}
      {result && "positions" in result && <div className="rounded border border-gold-700/25 p-2" aria-live="polite">
        <p>Progressed sky instant · {new Date(result.progressedUtcMs).toISOString().replace("T", " ").slice(0, 16)} UTC</p>
        <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 sm:grid-cols-3">
          {result.positions.map(({ body, longitude }) => {
            const planet = PLANETS.find(item => item.id === body)!;
            const position = degMinOf(longitude);
            return <p key={body}>{planet.glyph} {planet.name} · {position.deg}°{String(position.min).padStart(2, "0")}′ {SIGNS[position.sign].name}</p>;
          })}
        </div>
      </div>}
      <p>Geocentric tropical planetary longitudes only. This is not a full progressed chart: angles, houses, and progressed aspects are not calculated. A 365.2425-day symbolic year is used.{!chart.timeKnown ? " Birth time is unknown, so positions use assumed noon and may differ." : ""}{demo ? " This is a demonstration chart." : ""}</p>
    </div>
  </details>;
}
