import { useMemo, useState } from "react";
import { HOUSE_NAMES, SIGNS, type ChartData, type ChartInput } from "../lib/astro";
import { annualProfection } from "../lib/profection";

function today() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function AnnualProfection({ chart, input, demo }: { chart: ChartData; input: ChartInput | null; demo: boolean }) {
  const [asOfDate, setAsOfDate] = useState(today);
  const result = useMemo(() => {
    if (!input) return null;
    try { return { value: annualProfection(input.date, asOfDate, chart.timeKnown ? chart.ascLon : null) }; }
    catch (error) { return { error: error instanceof Error ? error.message : "Profection could not be calculated." }; }
  }, [input, asOfDate, chart.timeKnown, chart.ascLon]);
  if (!input) return null;
  const value = result && "value" in result ? result.value : null;
  const yearLord = value?.ruler ? chart.planets.find(planet => planet.name === value.ruler) : null;

  return <details className="rounded-lg border border-gold-700/25 bg-void-900/50 p-3">
    <summary className="cursor-pointer font-display text-[16px] text-ink-100">Annual profection</summary>
    <div className="mt-2 space-y-2 text-[11px] leading-relaxed text-ink-300">
      <p>A traditional 12-year timing cycle. Each birthday advances one Whole Sign house from the Rising sign.</p>
      <label htmlFor="profection-date" className="block">Explore date</label>
      <input id="profection-date" type="date" className="field" value={asOfDate} min={input.date} onChange={event => setAsOfDate(event.target.value)} />
      {result && "error" in result && <p role="alert" className="text-square">{result.error}</p>}
      {value && <div aria-live="polite" className="rounded border border-gold-700/25 p-2">
        <p>Age {value.age} · House {value.house} · {HOUSE_NAMES[value.house - 1]}</p>
        <p>Year begins {value.starts}; next birthday cycle begins {value.ends}.</p>
        {value.sign === null ? <p>Birth time is unknown, so the profected sign and traditional year lord cannot be confirmed.</p> : <>
          <p>{SIGNS[value.sign].glyph} {SIGNS[value.sign].name} · traditional year lord {value.ruler}</p>
          {yearLord && <p>Natal {value.ruler}: {SIGNS[yearLord.sign].name}, house {yearLord.house}.</p>}
        </>}
      </div>}
      <p>Uses Whole Sign counting even when the chart wheel uses another house system. February 29 birthdays advance on March 1 in non-leap years. Symbolic timing, not a prediction.{demo ? " This is a demonstration chart." : ""}</p>
    </div>
  </details>;
}
