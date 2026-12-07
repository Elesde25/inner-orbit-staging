import { useEffect, useState } from "react";

type Placement = { name: string; longitude: number };
type Connection = {
  id: string;
  status: "pending" | "accepted";
  chartSharing: { mutual: boolean };
  profile: { displayName: string | null };
};
type SharedChart = { planets: Placement[]; updatedAt: number };
type Comparison = {
  connectionId: string;
  aspects: { aPlanet: string; bPlanet: string; name: string; orb: number }[];
  composite: { name: string; longitude: number }[];
};
type RelationshipModel = {
  synastry: (first: { planets: Placement[] }, second: { planets: Placement[] }) => Comparison["aspects"];
  composite: (first: { planets: Placement[] }, second: { planets: Placement[] }) => { points: Comparison["composite"] };
};

export default function ConnectionPlacementShare({ placements }: { placements: Placement[] }) {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [status, setStatus] = useState("Loading connections…");
  const [busy, setBusy] = useState("");
  const [comparison, setComparison] = useState<Comparison | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/orbit/connections", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json() as { error?: string; connections: Connection[] };
        if (!response.ok) throw new Error(data.error || "Sign in to share placements.");
        if (active) {
          setConnections(data.connections);
          setStatus("");
        }
      })
      .catch((error: unknown) => {
        if (active) setStatus(error instanceof Error ? error.message : "Connections are unavailable.");
      });
    return () => { active = false; };
  }, []);

  async function share(connection: Connection) {
    setBusy(connection.id);
    setStatus("Sharing planetary placements…");
    try {
      const response = await fetch("/api/orbit/connection-chart-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: connection.id, placements: placements.map((point) => point.longitude) }),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || "Placements could not be shared.");
      setStatus(`Planetary placements shared with ${connection.profile.displayName || "your connection"}.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Placements could not be shared.");
    } finally {
      setBusy("");
    }
  }

  async function compare(connection: Connection) {
    setBusy(connection.id);
    setStatus("Loading shared placements…");
    setComparison(null);
    try {
      const response = await fetch(`/api/orbit/connection-chart-data?id=${encodeURIComponent(connection.id)}`, { cache: "no-store" });
      const data = await response.json() as { error?: string; chart: SharedChart | null };
      if (!response.ok) throw new Error(data.error || "Shared placements are unavailable.");
      if (!data.chart) {
        setStatus("No shared chart is available yet. Each person shares their own chart with a separate action.");
        return;
      }
      const model = (window as Window & { RelationshipModel?: RelationshipModel }).RelationshipModel;
      if (!model) throw new Error("Relationship calculations are unavailable.");
      const current = { planets: placements };
      setComparison({
        connectionId: connection.id,
        aspects: model.synastry(current, data.chart),
        composite: model.composite(current, data.chart).points,
      });
      setStatus("");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Shared placements are unavailable.");
    } finally {
      setBusy("");
    }
  }

  const eligible = connections.filter((connection) => connection.status === "accepted" && connection.chartSharing.mutual);

  return (
    <section className="rounded-lg border border-gold-700/25 bg-void-900/50 p-3" aria-labelledby="relationship-share-heading">
      <h3 id="relationship-share-heading" className="font-display text-[16px] text-ink-100">Relationship chart sharing</h3>
      <p className="mt-1 text-[11px] leading-relaxed text-ink-400">
        Share only this chart’s ten planetary longitudes. Birth details, houses, angles and name stay private.
        Sharing happens only when you choose a mutually consenting connection below.
      </p>
      {status && <p role="status" aria-live="polite" className="mt-2 text-[11px] text-gold-300">{status}</p>}
      {!status && eligible.length === 0 && <p className="mt-2 text-[11px] text-ink-500">No accepted connections have mutual chart consent.</p>}
      {eligible.length > 0 && (
        <ul className="mt-2 space-y-2">
          {eligible.map((connection) => (
            <li key={connection.id} className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-ink-200">
              <span>{connection.profile.displayName || "Private celestial profile"}</span>
              <button className="btn-ghost !px-2 !py-1 !text-[10px]" disabled={!!busy}
                onClick={() => void share(connection)}>
                {busy === connection.id ? "Sharing…" : "Share this chart"}
              </button>
              <button className="btn-ghost !px-2 !py-1 !text-[10px]" disabled={!!busy}
                onClick={() => void compare(connection)}>
                {busy === connection.id ? "Loading…" : "View comparison"}
              </button>
            </li>
          ))}
        </ul>
      )}
      {comparison && eligible.some((connection) => connection.id === comparison.connectionId) && (
        <div className="mt-3 space-y-3 border-t border-gold-700/25 pt-3" aria-live="polite">
          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-300">Closest synastry aspects · 6° orb</h4>
            {comparison.aspects.length ? (
              <ul className="mt-1 space-y-1 text-[11px] text-ink-300">
                {comparison.aspects.slice(0, 8).map((aspect, index) => (
                  <li key={`${aspect.aPlanet}-${aspect.bPlanet}-${aspect.name}-${index}`}>
                    {aspect.aPlanet} {aspect.name.toLowerCase()} {aspect.bPlanet} · {aspect.orb.toFixed(1)}° orb
                  </li>
                ))}
              </ul>
            ) : <p className="mt-1 text-[11px] text-ink-500">No major aspects within the 6° orb.</p>}
          </div>
          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-300">Composite planetary longitudes</h4>
            <ul className="mt-1 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-ink-300">
              {comparison.composite.map((point) => (
                <li key={point.name}>{point.name} · {point.longitude.toFixed(1)}°</li>
              ))}
            </ul>
          </div>
          <p className="text-[10px] leading-relaxed text-ink-500">
            Geometric comparison only; uses five major aspects and a fixed 6° local orb.
            Astrodienst draws synastry aspects with half natal orbs, so this is a different disclosed convention.
            {" "}<a className="underline" href="https://www.astro.com/faq/fq_fh_partner_e.htm" target="_blank" rel="noreferrer">Method source</a>.
            Independent review remains open.
          </p>
        </div>
      )}
    </section>
  );
}
