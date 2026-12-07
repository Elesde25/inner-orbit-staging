import { SIGNS, type ChartData } from "../lib/astro";
import { dignitiesOf } from "../lib/model";

const VISIBLE = new Set(["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn"]);
const DESCRIPTION: Record<string, string> = {
  domicile: "Traditional home sign",
  exaltation: "Traditional exaltation sign",
  detriment: "Opposite a home sign",
  fall: "Opposite an exaltation sign",
};

export default function TraditionalDignities({ chart, demo }: { chart: ChartData; demo: boolean }) {
  return <details className="rounded-lg border border-gold-700/25 bg-void-900/50 p-3">
    <summary className="cursor-pointer font-display text-[16px] text-ink-100">Traditional sign dignities</summary>
    <div className="mt-2 space-y-2 text-[11px] leading-relaxed text-ink-300">
      <p>Review sign-level domicile, exaltation, detriment, and fall for the seven visible planets.</p>
      <ul className="space-y-1 rounded border border-gold-700/25 p-2">
        {chart.planets.filter(planet => VISIBLE.has(planet.id)).map(planet => {
          const dignities = dignitiesOf(planet.id, planet.sign);
          return <li key={planet.id} className="grid grid-cols-[minmax(5rem,auto)_minmax(5rem,auto)_1fr] gap-2 border-b border-gold-700/15 py-1 last:border-0">
            <span>{planet.glyph} {planet.name}</span>
            <span>{SIGNS[planet.sign].name}</span>
            <span>{planet.signUncertain ? "Sign uncertain; birth time needed" : dignities.length ? dignities.map(dignity => DESCRIPTION[dignity]).join(" · ") : "No listed sign-level status"}</span>
          </li>;
        })}
      </ul>
      <p>This limited table omits triplicity, terms, faces, and accidental dignity. No listed status does not mean a planet lacks every dignity. Uranus, Neptune, and Pluto have no assigned classical status here. These categories are traditional interpretation, not measured strength or prediction.{demo ? " This is a demonstration chart." : ""}</p>
    </div>
  </details>;
}
