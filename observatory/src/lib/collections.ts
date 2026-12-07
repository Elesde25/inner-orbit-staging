import type { ChartInput } from "./astro";

export const CHART_KEY_PREFIX = "inner-orbit:chart:v1:";
export const CHART_COLLECTION_LIMIT = 12;

export interface SavedChart {
  id: string;
  savedAt: string;
  demo: boolean;
  input: ChartInput;
  placeLabel?: string;
  isSelf?: boolean;
}

export function isSavedChart(value: unknown): value is SavedChart {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<SavedChart>;
  const input = item.input as Partial<ChartInput> | undefined;
  return typeof item.id === "string" && /^[a-f0-9-]{36}$/.test(item.id)
    && typeof item.savedAt === "string" && !Number.isNaN(Date.parse(item.savedAt))
    && typeof item.demo === "boolean" && !!input
    && (item.isSelf === undefined || (typeof item.isSelf === "boolean" && (!item.isSelf || !item.demo)))
    && (item.placeLabel === undefined || (typeof item.placeLabel === "string" && item.placeLabel.length <= 100))
    && typeof input.name === "string" && input.name.length <= 40
    && typeof input.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input.date)
    && typeof input.time === "string" && /^\d{2}:\d{2}$/.test(input.time)
    && typeof input.timeKnown === "boolean" && typeof input.placeId === "string"
    && typeof input.lat === "number" && Number.isFinite(input.lat)
    && typeof input.lon === "number" && Number.isFinite(input.lon)
    && (input.tz === null || typeof input.tz === "string")
    && typeof input.tzOffset === "number" && Number.isFinite(input.tzOffset)
    && (input.houseSystem === undefined || ["placidus", "equal", "whole-sign"].includes(input.houseSystem))
    && (input.aspectOrbPercent === undefined || [50, 75, 100, 125, 150].includes(input.aspectOrbPercent));
}

export function loadSavedCharts(storage: Storage): SavedChart[] {
  const entries: SavedChart[] = [];
  for (let index = 0; index < storage.length; index++) {
    const key = storage.key(index);
    if (!key?.startsWith(CHART_KEY_PREFIX)) continue;
    const raw = storage.getItem(key);
    if (!raw || raw.length > 16000) continue;
    try {
      const item: unknown = JSON.parse(raw);
      if (isSavedChart(item) && key === CHART_KEY_PREFIX + item.id) entries.push(item);
    } catch { /* Preserve malformed records for manual recovery. */ }
  }
  return entries.sort((a, b) => b.savedAt.localeCompare(a.savedAt)).slice(0, CHART_COLLECTION_LIMIT);
}

export function saveChart(storage: Storage, input: ChartInput, demo: boolean, placeLabel = ""): "saved" | "duplicate" | "full" {
  const entries = loadSavedCharts(storage);
  if (entries.some(entry => JSON.stringify(entry.input) === JSON.stringify(input) && entry.demo === demo)) return "duplicate";
  let count = 0;
  for (let index = 0; index < storage.length; index++) if (storage.key(index)?.startsWith(CHART_KEY_PREFIX)) count++;
  if (count >= CHART_COLLECTION_LIMIT) return "full";
  const id = crypto.randomUUID();
  const item: SavedChart = { id, savedAt: new Date().toISOString(), demo, input, placeLabel: placeLabel.slice(0, 100) };
  storage.setItem(CHART_KEY_PREFIX + id, JSON.stringify(item));
  return "saved";
}

export function removeChart(storage: Storage, id: string): void {
  if (!/^[a-f0-9-]{36}$/.test(id)) throw new Error("Invalid saved chart identifier.");
  storage.removeItem(CHART_KEY_PREFIX + id);
}
