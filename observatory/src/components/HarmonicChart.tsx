import { useMemo, useState } from "react";
import { degMinOf, SIGNS, type ChartData } from "../lib/astro";
import { harmonicLongitude } from "../lib/harmonics";

const cx = 120;
const cy = 120;
const radius = 91;
function point(longitude: number, distance: number) {
  const angle = (longitude - 90) * Math.PI / 180;
  return { x: cx + Math.cos(angle) * distance, y: cy + Math.sin(angle) * distance };
}

export default function HarmonicChart({ chart, demo }: { chart: ChartData; demo: boolean }) {
  const [harmonic, setHarmonic] = useState(5);
  const positions = useMemo(() => chart.planets.map(planet => ({
    planet, longitude: harmonicLongitude(planet.lon, harmonic),
  })), [chart, harmonic]);

  return <details className="rounded-lg border border-gold-700/25 bg-void-900/50 p-3">
    <summary className="cursor-pointer font-display text-[16px] text-ink-100">Harmonic planet chart</summary>
    <div className="mt-2 space-y-2 text-[11px] leading-relaxed text-ink-300">
      <p>Multiply each natal zodiac longitude to reveal patterns in a chosen harmonic.</p>
      <label htmlFor="harmonic-number" className="block">Harmonic number</label>
      <select id="harmonic-number" className="field" value={harmonic} onChange={event => setHarmonic(Number(event.target.value))}>
        {Array.from({ length: 11 }, (_, index) => index + 2).map(number => <option key={number} value={number}>{number}</option>)}
      </select>
      <div className="flex flex-wrap items-start justify-center gap-3 rounded border border-gold-700/25 p-2" aria-live="polite">
        <svg viewBox="0 0 240 240" className="h-60 w-60 max-w-full shrink-0" role="img" aria-label={`Harmonic ${harmonic} planet wheel; positions are listed beside it`}>
          <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#a98959" strokeWidth="1" />
          <circle cx={cx} cy={cy} r="63" fill="none" stroke="#a98959" strokeOpacity=".45" strokeWidth="1" />
          {Array.from({ length: 12 }, (_, index) => {
            const outer = point(index * 30, radius);
            const inner = point(index * 30, 63);
            const label = point(index * 30 + 15, 105);
            return <g key={index}>
              <line x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} stroke="#a98959" strokeOpacity=".45" />
              <text x={label.x} y={label.y} textAnchor="middle" dominantBaseline="central" fill="#d9c08a" fontSize="13">{SIGNS[index].glyph}</text>
            </g>;
          })}
          {positions.map(({ planet, longitude }, index) => {
            const marker = point(longitude, 49 - (index % 3) * 8);
            return <text key={planet.id} x={marker.x} y={marker.y} textAnchor="middle" dominantBaseline="central" fill={planet.color} fontSize="13">{planet.glyph}</text>;
          })}
        </svg>
        <ul className="grid min-w-0 flex-1 grid-cols-2 gap-x-3 gap-y-1 sm:grid-cols-1">
          {positions.map(({ planet, longitude }) => {
            const position = degMinOf(longitude);
            return <li key={planet.id}>{planet.glyph} {planet.name} · {position.deg}°{String(position.min).padStart(2, "0")}′ {SIGNS[position.sign].name}</li>;
          })}
        </ul>
      </div>
      <p>Geocentric tropical planet longitudes only. The wheel does not calculate harmonic angles, houses, or aspects. Natal longitudes are multiplied by {harmonic} and reduced modulo 360. Symbolic study, not prediction.{!chart.timeKnown ? " Birth time is unknown, so Moon and fast-body positions may differ." : ""}{demo ? " This is a demonstration chart." : ""}</p>
    </div>
  </details>;
}
