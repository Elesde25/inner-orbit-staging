import { useEffect, useMemo, useState } from "react";
import {
  calculateTransitContacts, computeTransitPositions, fmtDegMin, SIGNS,
  type ChartData, type TransitPosition,
} from "../lib/astro";

const ASPECT_NAMES: Record<string, string> = {
  conj: "Conjunction", opp: "Opposition", square: "Square",
  trine: "Trine", sextile: "Sextile", quincunx: "Quincunx",
};
const ASPECT_COPY: Record<string, string> = {
  conj: "Two symbolic themes meet at the same point. Notice what feels joined or intensified.",
  opp: "Two symbolic themes face one another. Look for a useful balance between their needs.",
  square: "Two symbolic themes create friction. Name the tension before choosing a response.",
  trine: "Two symbolic themes move in an easy flow. Notice where that ease can support deliberate action.",
  sextile: "Two symbolic themes offer an opening. The opportunity may need a conscious first step.",
  quincunx: "Two symbolic themes ask for adjustment. A small change may help them coexist.",
};
const dateString = (date: Date) => date.toISOString().slice(0, 10);
const utcNow = new Date();

function dayLimit(date: string): number {
  const start = new Date(`${date}T00:00:00Z`).getTime();
  const end = Date.UTC(2050, 11, 31);
  return Math.max(0, Math.min(365, Math.floor((end - start) / 86400000)));
}

function dayText(date: string, offset: number): string {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + offset);
  return dateString(next);
}

function TransitWheel({ natal, moving, contacts, selected }: {
  natal: ChartData["planets"];
  moving: TransitPosition[];
  contacts: ReturnType<typeof calculateTransitContacts>;
  selected: number;
}) {
  const point = (longitude: number, radius: number) => {
    const angle = (longitude - 90) * Math.PI / 180;
    return [190 + Math.cos(angle) * radius, 190 + Math.sin(angle) * radius] as const;
  };
  return (
    <div className="mx-auto w-full max-w-[380px]">
      <svg viewBox="0 0 380 380" role="img" aria-label="Natal planets in gold and current transit planets in violet">
        {[60, 105, 150, 180].map((radius) => <circle key={radius} cx="190" cy="190" r={radius} fill="none" stroke="#b9956338" />)}
        {Array.from({ length: 12 }, (_, index) => {
          const [x1, y1] = point(index * 30, 60);
          const [x2, y2] = point(index * 30, 180);
          const [lx, ly] = point(index * 30 + 15, 167);
          return <g key={index}><path d={`M${x1},${y1} L${x2},${y2}`} stroke="#b9956338" /><text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fill="#d9c8e9" fontSize="14">{SIGNS[index].glyph}</text></g>;
        })}
        {contacts.filter((contact) => contact.transitIndex === selected).map((contact) => {
          const a = point(moving[contact.transitIndex].lon, 132);
          const b = point(natal[contact.natalIndex].lon, 88);
          return <path key={`${contact.transitIndex}-${contact.natalIndex}-${contact.type}`} d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke="#9d74dc" strokeOpacity=".6" />;
        })}
        {natal.map((planet) => {
          const [x, y] = point(planet.lon, 88);
          return <g key={`natal-${planet.id}`}><circle cx={x} cy={y} r="8" fill="#e8bd73" /><text x={x} y={y + 4} textAnchor="middle" fill="#25172b" fontSize="10">{planet.glyph}</text></g>;
        })}
        {moving.map((planet) => {
          const [x, y] = point(planet.lon, 132);
          return <g key={`transit-${planet.index}`}><circle cx={x} cy={y} r={planet.index === selected ? 11 : 8} fill="#aa81e5" stroke={planet.index === selected ? "#f4e4ff" : "#39244e"} strokeWidth="2" /><text x={x} y={y + 4} textAnchor="middle" fill="#21142b" fontSize="10">{planet.glyph}</text></g>;
        })}
        <text x="190" y="186" textAnchor="middle" fill="#f0d9ad" fontSize="12">BIRTH SKY</text>
        <text x="190" y="203" textAnchor="middle" fill="#c4addd" fontSize="11">+ MOVING SKY</text>
      </svg>
      <div className="flex justify-center gap-4 text-[11px] text-ink-400" aria-hidden="true">
        <span><b className="text-[#e8bd73]">●</b> Natal</span><span><b className="text-[#aa81e5]">●</b> Transit</span>
      </div>
    </div>
  );
}

export default function TransitExplorer({ chart }: { chart: ChartData }) {
  const [anchorDate, setAnchorDate] = useState(dateString(utcNow));
  const [time, setTime] = useState(`${String(utcNow.getUTCHours()).padStart(2, "0")}:${String(utcNow.getUTCMinutes()).padStart(2, "0")}`);
  const [offset, setOffset] = useState(0);
  const [speed, setSpeed] = useState(7);
  const [orb, setOrb] = useState(3);
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const maxDays = dayLimit(anchorDate);
  const selectedDate = dayText(anchorDate, offset);
  const transit = useMemo(() => {
    const utcMs = Date.parse(`${selectedDate}T${time}:00Z`);
    return Number.isFinite(utcMs) ? computeTransitPositions(utcMs) : [];
  }, [selectedDate, time]);
  const contacts = useMemo(() => calculateTransitContacts(transit, chart.planets, orb), [transit, chart.planets, orb]);
  const selectedPlanet = transit[selected];
  const planetContacts = contacts.filter((contact) => contact.transitIndex === selected);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!playing || reducedMotion) return;
    if (offset >= maxDays) { setPlaying(false); return; }
    const timer = window.setTimeout(() => setOffset((current) => Math.min(maxDays, current + speed)), 1000);
    return () => window.clearTimeout(timer);
  }, [playing, reducedMotion, maxDays, offset, speed]);

  function changeAnchor(value: string) {
    setPlaying(false);
    setAnchorDate(value);
    setOffset(0);
  }

  function changeOffset(value: number) {
    setPlaying(false);
    setOffset(Math.max(0, Math.min(maxDays, value)));
  }

  function natalHouseAt(longitude: number): number | null {
    for (let index = 0; index < chart.cusps.length; index += 1) {
      const start = chart.cusps[index];
      const end = chart.cusps[(index + 1) % chart.cusps.length];
      const span = (end - start + 360) % 360;
      const distance = (longitude - start + 360) % 360;
      if (span > 0 && distance < span) return index + 1;
    }
    return null;
  }

  return (
    <section className="space-y-3" aria-label="Animated transits explorer">
      <header className="rounded-lg border border-violet-300/20 bg-violet-950/25 p-3.5">
        <p className="label-caps text-violet-200">TRANSITS · EXPERT VIEW</p>
        <h2 className="mt-1 font-display text-[19px] text-ink-100">Two skies, one moment</h2>
        <p className="mt-1 text-[12px] leading-relaxed text-ink-400">Gold marks your fixed birth planets. Violet marks planets at selected UTC time. Positions use the Observatory’s bundled Astronomy Engine calculator.</p>
      </header>

      <section className="rounded-lg border border-gold-700/25 bg-void-900/50 p-3.5" aria-label="Transit date and playback controls">
        <div className="grid grid-cols-2 gap-2">
          <label className="text-[11px] text-ink-400">Start date · UTC
            <input className="field mt-1 w-full" type="date" min="1800-01-01" max="2050-12-31" required value={anchorDate} onChange={(event) => { if (event.target.value) changeAnchor(event.target.value); }} />
          </label>
          <label className="text-[11px] text-ink-400">Time · UTC
            <input className="field mt-1 w-full" type="time" required value={time} onChange={(event) => { if (event.target.value) { setPlaying(false); setTime(event.target.value); } }} />
          </label>
        </div>
        <label className="mt-3 block text-[11px] text-ink-400" htmlFor="transit-day">Timeline · <output>{selectedDate} UTC</output>
          <input id="transit-day" className="mt-1 block min-h-10 w-full accent-violet-300" type="range" min="0" max={maxDays} value={offset} onChange={(event) => changeOffset(Number(event.target.value))} aria-valuetext={`${selectedDate} UTC`} />
        </label>
        <div className="mt-2 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-end">
          <button className="btn-ghost min-h-11" type="button" disabled={!offset} onClick={() => changeOffset(offset - 1)}>Previous day</button>
          <button className="btn-ghost min-h-11 active" type="button" disabled={reducedMotion || maxDays === 0} aria-pressed={playing} onClick={() => {
            if (playing) { setPlaying(false); return; }
            if (offset >= maxDays) setOffset(0);
            setPlaying(true);
          }}>{playing ? "Pause" : "Play"}</button>
          <button className="btn-ghost min-h-11" type="button" disabled={offset >= maxDays} onClick={() => changeOffset(offset + 1)}>Next day</button>
          <label className="col-span-3 grid gap-1 text-[11px] text-ink-400 sm:col-span-1">Speed
            <select className="field min-h-11" value={speed} onChange={(event) => setSpeed(Number(event.target.value))}>
              <option value="1">1 day / step</option><option value="7">7 days / step</option><option value="30">30 days / step</option>
            </select>
          </label>
          <label className="col-span-3 grid gap-1 text-[11px] text-ink-400 sm:col-span-1">Aspect tolerance
            <select className="field min-h-11" value={orb} onChange={(event) => setOrb(Number(event.target.value))}>
              {[1, 2, 3, 4, 5, 6, 8].map((value) => <option key={value} value={value}>{value}° from exact</option>)}
            </select>
          </label>
        </div>
        {reducedMotion && <p className="mt-2 text-[11px] text-ink-500">Playback is off because reduced motion is enabled. Use the date and timeline controls to step through positions.</p>}
      </section>

      <div className="rounded-lg border border-gold-700/25 bg-void-900/40 p-2.5"><TransitWheel natal={chart.planets} moving={transit} contacts={contacts} selected={selected} /></div>

      <nav className="flex gap-1 overflow-x-auto pb-1" aria-label="Choose transiting planet">
        {transit.map((planet) => <button key={planet.index} type="button" aria-pressed={selected === planet.index} onClick={() => setSelected(planet.index)} className={`min-h-11 shrink-0 rounded-full border px-3 text-[11px] ${selected === planet.index ? "border-violet-300/70 bg-violet-300/15 text-violet-100" : "border-gold-700/25 text-ink-400"}`}>
          {planet.glyph} {planet.name}
        </button>)}
      </nav>

      {selectedPlanet && <section className="rounded-lg border border-violet-300/20 bg-violet-950/20 p-3.5" aria-live="polite">
        <p className="label-caps text-violet-200">MOVING {selectedPlanet.name.toUpperCase()} · {selectedDate} {time} UTC</p>
        <h3 className="mt-1 font-display text-[18px] text-ink-100">{selectedPlanet.name} in {SIGNS[Math.floor(selectedPlanet.lon / 30)].name}</h3>
        <p className="mt-1 text-[12px] text-ink-300">{fmtDegMin(selectedPlanet.lon)} · {selectedPlanet.retro ? "Retrograde" : "Direct"} · {selectedPlanet.speed.toFixed(4)}° per day</p>
        <p className="mt-2 text-[12px] leading-relaxed text-ink-400">Astrology frames this transit symbolically. Treat each connection as a reflection prompt, not a prediction or instruction.</p>
        <h4 className="mt-3 text-[12px] font-semibold text-gold-200">Contacts to natal planets · {planetContacts.length}</h4>
        {planetContacts.length ? <ul className="mt-2 space-y-2">
          {planetContacts.map((contact) => {
            const natal = chart.planets[contact.natalIndex];
            return <li key={`${contact.transitIndex}-${contact.natalIndex}-${contact.type}`} className="rounded-md border border-gold-700/20 bg-black/10 p-2.5">
              <p className="text-[12px] text-ink-100">{selectedPlanet.name} {ASPECT_NAMES[contact.type].toLowerCase()} natal {natal.name}</p>
              <p className="mt-0.5 text-[11px] text-ink-400">{contact.separation.toFixed(3)}° apart · {contact.orb.toFixed(3)}° from exact {contact.orb < 0.05 ? "· exact" : ""}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-ink-400">{ASPECT_COPY[contact.type]}</p>
            </li>;
          })}
        </ul> : <p className="mt-1 text-[11px] text-ink-400">No selected-body contacts fall within {orb}° of a configured aspect.</p>}
      </section>}

      <details className="rounded-lg border border-gold-700/25 bg-void-900/40 p-3.5">
        <summary className="cursor-pointer text-[12px] text-gold-200">Expert detail · all positions and contacts</summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[460px] text-left text-[11px]">
            <caption className="mb-2 text-left text-ink-500">Calculated tropical, geocentric longitudes for {selectedDate} {time} UTC. Houses remain natal and do not move.</caption>
            <thead><tr className="border-b border-gold-700/30 text-ink-400"><th className="p-2">Body</th><th className="p-2">Sign position</th><th className="p-2">Longitude</th><th className="p-2">Motion °/day</th><th className="p-2">Natal house</th></tr></thead>
            <tbody>{transit.map((planet) => <tr key={planet.index} className="border-b border-gold-700/15 text-ink-300"><th className="p-2">{planet.glyph} {planet.name}</th><td className="p-2">{SIGNS[Math.floor(planet.lon / 30)].name} {fmtDegMin(planet.lon)}</td><td className="p-2">{planet.lon.toFixed(5)}°</td><td className="p-2">{planet.speed.toFixed(4)} {planet.retro ? "℞" : "direct"}</td><td className="p-2">{natalHouseAt(planet.lon) ?? "Unavailable"}</td></tr>)}</tbody>
          </table>
          <h4 className="mt-4 text-[12px] font-semibold text-gold-200">All detected contacts · tightest first</h4>
          {contacts.length ? <ul className="mt-2 space-y-1">{contacts.map((contact) => <li key={`all-${contact.transitIndex}-${contact.natalIndex}-${contact.type}`} className="text-[11px] text-ink-300">{transit[contact.transitIndex].name} {ASPECT_NAMES[contact.type].toLowerCase()} natal {chart.planets[contact.natalIndex].name} · {contact.orb.toFixed(3)}° orb</li>)}</ul> : <p className="mt-1 text-[11px] text-ink-500">No contacts within the selected orb.</p>}
          <details className="mt-3 text-[12px] leading-relaxed text-ink-300">
            <summary className="cursor-pointer text-gold-300">How the positions are calculated</summary>
            <p className="mt-2">Planet positions are calculated for the selected UTC time using geocentric tropical ecliptic longitudes, with light-time correction and without stellar aberration. <a className="underline underline-offset-2" href="https://github.com/cosinekitty/astronomy" target="_blank" rel="noreferrer">Astronomy Engine</a> targets accuracy within one arcminute against reference ephemerides. Positions near a sign boundary can change with rounding or the input time. The aspect descriptions are astrological interpretations.</p>
          </details>
        </div>
      </details>
    </section>
  );
}
