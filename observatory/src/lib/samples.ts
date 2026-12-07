import { computeChart, type ChartData, type ChartInput } from "./astro";

export interface SampleMeta {
  id: string;
  name: string;
  place: string;
  input: ChartInput;
  note: string;
  sourceUrl: string;
}

export const SAMPLES: SampleMeta[] = [
  {
    id: "lana-del-rey", name: "Lana Del Rey", place: "New York, NY",
    input: {
      name: "Lana Del Rey", date: "1985-06-21", time: "16:47", timeKnown: true,
      placeId: "new-york", lat: 40 + 43 / 60, lon: -74, tz: "America/New_York", tzOffset: -4,
    },
    note: "Birth time reported from memory (Rodden A)",
    sourceUrl: "https://www.astro.com/astro-databank/Del_Rey,_Lana",
  },
  {
    id: "leonardo-dicaprio", name: "Leonardo DiCaprio", place: "Los Angeles, CA",
    input: {
      name: "Leonardo DiCaprio", date: "1974-11-11", time: "02:47", timeKnown: true,
      placeId: "los-angeles", lat: 34 + 3 / 60, lon: -(118 + 15 / 60), tz: "America/Los_Angeles", tzOffset: -8,
    },
    note: "Birth time from a birth record (Rodden AA)",
    sourceUrl: "https://www.astro.com/astro-databank/DiCaprio,_Leonardo",
  },
  {
    id: "donald-glover", name: "Donald Glover", place: "Edwards Air Force Base, CA",
    input: {
      name: "Donald Glover", date: "1983-09-25", time: "05:56", timeKnown: true,
      placeId: "custom", lat: 34 + 54 / 60, lon: -(117 + 52 / 60), tz: "America/Los_Angeles", tzOffset: -7,
    },
    note: "Birth time from a birth record (Rodden AA)",
    sourceUrl: "https://www.astro.com/astro-databank/Glover,_Donald",
  },
];

export interface LoadedSample { meta: SampleMeta; chart: ChartData }

let cache: LoadedSample[] | null = null;

export function loadSamples(): LoadedSample[] {
  if (cache) return cache;
  cache = SAMPLES.map((meta) => {
    const chart = computeChart(meta.input);
    return { meta, chart: { ...chart, placeLabel: meta.place } };
  });
  return cache;
}
