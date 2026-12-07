import { norm360, returnBodyLongitude } from "./astro";

export type ReturnBody = "sun" | "moon";

export function nextReturnMoment(
  body: ReturnBody, natalLongitude: number, afterUtcMs: number,
  longitudeAt: (body: ReturnBody, utcMs: number) => number = returnBodyLongitude,
) {
  if (!Number.isFinite(natalLongitude) || !Number.isFinite(afterUtcMs)) throw new Error("Return inputs are invalid.");
  const target = norm360(natalLongitude);
  const step = body === "sun" ? 86400000 : 21600000;
  const steps = body === "sun" ? 380 : 128;
  let lower = afterUtcMs;
  let previous = norm360(longitudeAt(body, lower) - target);
  if (previous < 1e-8) return lower;
  for (let index = 0; index < steps; index++) {
    const upper = lower + step;
    const current = norm360(longitudeAt(body, upper) - target);
    if (current < previous - 180) {
      let left = lower;
      let right = upper;
      while (right - left > 1000) {
        const middle = Math.floor((left + right) / 2);
        if (norm360(longitudeAt(body, middle) - target) > 180) left = middle;
        else right = middle;
      }
      return right;
    }
    lower = upper;
    previous = current;
  }
  throw new Error(`No ${body} return found in the expected interval.`);
}
