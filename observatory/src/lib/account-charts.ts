import { CHART_COLLECTION_LIMIT, isSavedChart, type SavedChart } from "./collections";
import type { ChartInput } from "./astro";

export const ACCOUNT_CHARTS_KEY = "inner-orbit:account-charts:v1";
type Snapshot = { records: Record<string, { value: string; updatedAt: number }> };
type AccountData = { userId: string; revision: number; snapshot: Snapshot };
type Mutation = (items: SavedChart[]) => { items: SavedChart[]; changed: boolean; message: string };

export function parseAccountCharts(raw?: string): SavedChart[] {
  if (raw === undefined) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed) || parsed.length > CHART_COLLECTION_LIMIT || !parsed.every(isSavedChart)
      || new Set(parsed.map(item => item.id)).size !== parsed.length
      || parsed.filter(item => item.isSelf).length > 1) throw new Error("The saved chart collection could not be read.");
  return parsed;
}

async function getAccountData(userId: string): Promise<AccountData> {
  const result = await fetch("/api/orbit/data", { cache: "no-store", credentials: "same-origin" });
  if (!result.ok) throw new Error(result.status === 401 ? "Please sign in again." : "Account charts are unavailable right now.");
  const data: AccountData = await result.json();
  if (data.userId !== userId || !Number.isSafeInteger(data.revision) || !data.snapshot?.records)
    throw new Error("Your account changed. Sign in again before saving.");
  return data;
}

export async function loadAccountCharts(userId: string): Promise<SavedChart[]> {
  const data = await getAccountData(userId);
  return parseAccountCharts(data.snapshot.records[ACCOUNT_CHARTS_KEY]?.value);
}

async function updateAccountCharts(userId: string, mutate: Mutation) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const { snapshot, revision } = await getAccountData(userId);
    const change = mutate(parseAccountCharts(snapshot.records[ACCOUNT_CHARTS_KEY]?.value));
    if (!change.changed) return change;
    if (change.items.length) snapshot.records[ACCOUNT_CHARTS_KEY] = { value: JSON.stringify(change.items), updatedAt: Date.now() };
    else delete snapshot.records[ACCOUNT_CHARTS_KEY];
    const response = await fetch("/api/orbit/data", {
      method: "PUT", credentials: "same-origin", cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, revision, snapshot }),
    });
    if (response.ok) return change;
    if (response.status !== 409) throw new Error(response.status === 401 ? "Please sign in again." : "Your account could not save the chart.");
  }
  throw new Error("Your account changed on another device. Try again.");
}

export function saveAccountChart(userId: string, input: ChartInput, demo: boolean, placeLabel: string, asSelf = false) {
  const chart: SavedChart = { id: crypto.randomUUID(), savedAt: new Date().toISOString(), input, demo, placeLabel: placeLabel.slice(0, 100) };
  return updateAccountCharts(userId, items => {
    if (asSelf && demo) throw new Error("A sample cannot be marked as your own chart.");
    const existing = items.find(item => item.demo === demo && JSON.stringify(item.input) === JSON.stringify(input));
    if (existing) return asSelf && !existing.isSelf ? designate(items, existing.id) : { items, changed: false, message: "This chart is already saved to your account." };
    if (items.length >= CHART_COLLECTION_LIMIT) return { items, changed: false, message: "Your account has 12 saved charts. Remove one before saving another." };
    return asSelf ? designate([chart, ...items], chart.id) : { items: [chart, ...items], changed: true, message: "Chart saved privately to your account." };
  });
}

function designate(items: SavedChart[], id: string) {
  const selected = items.find(item => item.id === id && !item.demo);
  if (!selected) throw new Error("That chart is no longer available.");
  const next = items.map(item => {
    if (item.id === id) return { ...item, isSelf: true };
    if (!item.isSelf) return item;
    const copy = { ...item }; delete copy.isSelf; return copy;
  });
  return { items: next, changed: !selected.isSelf, message: "Saved as your own chart." };
}

export function setPrimaryAccountChart(userId: string, id: string) {
  return updateAccountCharts(userId, items => designate(items, id));
}

export function removeAccountChart(userId: string, id: string) {
  return updateAccountCharts(userId, items => ({ items: items.filter(item => item.id !== id), changed: items.some(item => item.id === id), message: "Chart removed from your account." }));
}
