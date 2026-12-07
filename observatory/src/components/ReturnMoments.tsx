import { useMemo, useState } from "react";
import type { ChartData, ChartInput } from "../lib/astro";
import { nextReturnMoment } from "../lib/returns";

function today() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function utcLabel(utcMs: number) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium", timeStyle: "short", timeZone: "UTC",
  }).format(new Date(utcMs)) + " UTC";
}

export default function ReturnMoments({ chart, input, demo }: { chart: ChartData; input: ChartInput | null; demo: boolean }) {
  const [asOfDate, setAsOfDate] = useState(today);
  const result = useMemo(() => {
    if (!input || !/^\d{4}-\d{2}-\d{2}$/.test(asOfDate)) return null;
    if (asOfDate < input.date) return { error: "Choose a date on or after birth." };
    try {
      const after = Date.parse(`${asOfDate}T00:00:00Z`);
      return {
        solar: nextReturnMoment("sun", chart.planets[0].lon, after),
        lunar: nextReturnMoment("moon", chart.planets[1].lon, after),
      };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Return moments could not be calculated." };
    }
  }, [asOfDate, chart, input]);
  if (!input) return null;

  return <details className="rounded-lg border border-gold-700/25 bg-void-900/50 p-3">
    <summary className="cursor-pointer font-display text-[16px] text-ink-100">Solar and lunar returns</summary>
    <div className="mt-2 space-y-2 text-[11px] leading-relaxed text-ink-300">
      <p>Find the next moments when the Sun and Moon return to their natal zodiac longitudes.</p>
      <label htmlFor="return-after-date" className="block">Search after date</label>
      <input id="return-after-date" type="date" className="field" value={asOfDate} min={input.date} onChange={event => setAsOfDate(event.target.value)} />
      {result && "error" in result && <p role="alert" className="text-square">{result.error}</p>}
      {result && "solar" in result && typeof result.solar === "number" && typeof result.lunar === "number" && <div className="rounded border border-gold-700/25 p-2" aria-live="polite">
        <p>Solar return · {utcLabel(result.solar)}</p>
        <p>Lunar return · {utcLabel(result.lunar)}</p>
      </div>}
      <p>Moments use UTC and geocentric tropical longitude. These are not full return charts; a return location has not been chosen.{!chart.timeKnown ? " Birth time is unknown, so natal positions use assumed noon and return times are approximate." : ""}{demo ? " This is a demonstration chart." : ""}</p>
    </div>
  </details>;
}
