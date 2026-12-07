import { validateChartInput, type ChartInput } from "./astro";

export function createChartLink(origin: string, input: ChartInput, demoId?: string) {
  const link = new URL("/observatory/", origin);
  const { date, time, timeKnown, placeId, lat, lon, tz, tzOffset, houseSystem, aspectOrbPercent } = input;
  link.hash = new URLSearchParams(demoId ? { sample: demoId } : {
    chart: JSON.stringify({ date, time, timeKnown, placeId, lat, lon, tz, tzOffset, houseSystem, aspectOrbPercent }),
  }).toString();
  return link.href;
}

export function readChartLink(raw: string): ChartInput {
  if (raw.length > 1024) throw new Error("This chart link is too long.");
  const data = JSON.parse(raw);
  if (!data || typeof data.date !== "string" || typeof data.time !== "string" ||
      typeof data.timeKnown !== "boolean" || typeof data.placeId !== "string" || data.placeId.length > 100 ||
      (data.tz !== null && (typeof data.tz !== "string" || data.tz.length > 64))) {
    throw new Error("This chart link has incomplete birth details.");
  }
  const { date, time, timeKnown, placeId, lat, lon, tz, tzOffset, houseSystem, aspectOrbPercent } = data;
  const input: ChartInput = { name: "", date, time, timeKnown, placeId, lat, lon, tz, tzOffset, houseSystem, aspectOrbPercent };
  const problem = validateChartInput(input);
  if (problem) throw new Error(problem);
  return input;
}
