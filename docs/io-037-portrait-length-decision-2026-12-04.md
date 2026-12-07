# Cosmic Portrait Length — Decision Packet (R-10)

Date: 2026-12-04
Status: **owner decision required**. Measurement and consistency check are complete.

## Measured

Generated deterministically from `buildCosmicPortrait` for all three demo charts
(`npm run test:portrait`, source in `verification/portrait-word-count-2026-12-04.txt`):

| Demo chart | Words | Reading time | Chapter range |
|---|---:|---:|---:|
| Maya | 4,206 | 20 min | 172–466 |
| Theo | 4,322 | 21 min | 197–489 |
| June | 4,426 | 21 min | 177–453 |

Reading time is `round(words / 210)` in the engine, so the rendered label
matches the measured count for every chart.

## The gap

The design note referenced in the plan describes a 2,500–4,000-word long-form
interpretation. All three charts exceed 4,000 by 206–426 words (5–11%). No
required section is missing: the Big Three, aspects, practical reflections,
accuracy notes, and limits are all present.

## Options

### Option A — Keep the current length and update the note (recommended)

- Change the design note to **4,000–4,500 words** (observed 4,206–4,426).
- Cost: one documentation edit plus tightening the test range.
- Risk: readings are ~20–21 minutes, which is long for mobile; the existing
  chapter navigation and per-chart progress mitigate this.
- Evidence that this is deliberate: every demo is within 220 words of the
  others, and chapters are already bounded (170–490 words).

### Option B — Treat 4,000 as a ceiling and trim

- Remove 206–426 words per chart without losing the Big Three, tightest
  aspects, practical actions, or accuracy/limits.
- Candidate cuts: repeated accuracy disclaimers (the opening already explains
  symbolic language), duplicated element/modality restatements, and the longest
  sign descriptions (chapters 11–12 at 437–466 words).
- Cost: editorial rewrite of shared lexicon text, regeneration of all demos,
  and a readability re-review.
- Risk: nuance loss in the two longest chapters.

## Recommendation

Option A unless the owner specifically wants a shorter mobile read. The
portrait is deterministic and sectioned; length is not caused by filler, and
the spread across charts is tight.

## What is already enforced

`tests/portrait-length.mjs` fails if:

- a demo portrait is empty or has fewer than 10 chapters;
- the reading-time label disagrees with the word count;
- a portrait falls outside a 3,000–5,000-word sanity range.

The exact 2,500–4,000 vs 4,000–4,500 assertion is intentionally **not**
enforced until the owner chooses.

## Owner decision

- [ ] Option A — accept 4,000–4,500 words; update the design note.
- [ ] Option B — trim to ≤4,000 words.
- [ ] Other range: ______.

Recorded by: reconciliation agent, 2026-12-04.
