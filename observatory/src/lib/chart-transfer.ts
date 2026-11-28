import type { ChartData, ChartInput } from "./astro";

export const CHART_TRANSFER_SCHEMA = "inner-orbit.observatory-chart";
export const CHART_TRANSFER_VERSION = 1;
export const CHART_TRANSFER_MAX_BYTES = 250000;

export function createChartTransfer(chart: ChartData, sourceInput: ChartInput, demo: boolean, omitName = false) {
  return {
    schema: CHART_TRANSFER_SCHEMA,
    version: CHART_TRANSFER_VERSION,
    exportedAt: new Date().toISOString(),
    demo,
    sourceInput: omitName ? { ...sourceInput, name: "" } : sourceInput,
    chart: omitName ? { ...chart, name: "" } : chart,
  };
}

export function parseChartTransfer(raw: string, calculate: (input: ChartInput) => ChartData) {
  if (raw.length > CHART_TRANSFER_MAX_BYTES) throw new Error("Chart file is too large.");
  let parsed: Record<string, unknown>;
  try { parsed = JSON.parse(raw); }
  catch { throw new Error("Chart file is not valid JSON."); }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)
      || parsed.schema !== CHART_TRANSFER_SCHEMA || parsed.version !== CHART_TRANSFER_VERSION
      || typeof parsed.demo !== "boolean") {
    throw new Error("This is not a supported Inner Orbit chart export.");
  }
  const input = parsed.sourceInput as Partial<ChartInput> | undefined;
  if (!input || typeof input !== "object" || Array.isArray(input)
      || typeof input.name !== "string" || input.name.length > 40
      || typeof input.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(input.date)
      || typeof input.time !== "string" || !/^\d{2}:\d{2}$/.test(input.time)
      || typeof input.timeKnown !== "boolean" || typeof input.placeId !== "string"
      || typeof input.lat !== "number" || !Number.isFinite(input.lat)
      || typeof input.lon !== "number" || !Number.isFinite(input.lon)
      || (input.tz !== null && (typeof input.tz !== "string" || input.tz.length > 64))
      || typeof input.tzOffset !== "number" || !Number.isFinite(input.tzOffset)
      || (input.houseSystem !== undefined && !["placidus", "equal", "whole-sign"].includes(input.houseSystem))
      || (input.aspectOrbPercent !== undefined && ![50, 75, 100, 125, 150].includes(input.aspectOrbPercent))) {
    throw new Error("Chart birth inputs are incomplete or invalid.");
  }
  const source = parsed.chart as Partial<ChartData> | undefined;
  if (!source || typeof source !== "object" || Array.isArray(source)
      || typeof source.utcMs !== "number" || !Number.isFinite(source.utcMs)
      || typeof source.placeLabel !== "string" || source.placeLabel.length > 100
      || !Array.isArray(source.planets) || source.planets.length !== 10
      || !Array.isArray(source.cusps) || source.cusps.length !== 12
      || !Array.isArray(source.aspects)) {
    throw new Error("Chart calculation data is incomplete.");
  }
  let chart: ChartData;
  try { chart = calculate(input as ChartInput); }
  catch { throw new Error("Chart birth inputs could not be recalculated."); }
  if (chart.utcMs !== source.utcMs || chart.houseSystem !== source.houseSystem
      || chart.aspectOrbPercent !== (source.aspectOrbPercent ?? 100)
      || typeof source.ascLon !== "number" || Math.abs(chart.ascLon - source.ascLon) > 0.01
      || typeof source.mcLon !== "number" || Math.abs(chart.mcLon - source.mcLon) > 0.01
      || chart.cusps.some((cusp, index) => typeof source.cusps?.[index] !== "number" || Math.abs(cusp - source.cusps[index]) > 0.01)
      || chart.aspects.length !== source.aspects.length
      || chart.aspects.some((aspect, index) => {
        const original = source.aspects?.[index];
        return !original || original.a !== aspect.a || original.b !== aspect.b || original.type !== aspect.type
          || typeof original.orb !== "number" || Math.abs(original.orb - aspect.orb) > 0.01;
      })
      || chart.planets.some((planet, index) => {
    const original = source.planets?.[index];
    return !original || original.name !== planet.name || original.house !== planet.house
      || typeof original.lon !== "number" || !Number.isFinite(original.lon)
      || Math.abs(original.lon - planet.lon) > 0.01;
  })) throw new Error("Chart data does not match its birth inputs.");
  chart.placeLabel = source.placeLabel;
  return { chart, input: input as ChartInput, demo: parsed.demo === true };
}
