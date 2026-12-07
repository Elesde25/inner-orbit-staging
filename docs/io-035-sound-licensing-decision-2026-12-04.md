# Sound Asset Licensing Decision (R-27)

Date: 2026-12-04
Status: **owner decision required.** Inventory and automation are complete; no
asset has been removed, replaced, or re-licensed.

## Inventory

Automated check: `npm run test:audio-assets` (`tests/audio-assets.mjs`).

| Asset | Runtime use | Provenance | Terms |
|---|---|---|---|
| `celestial-ambient.wav` | main ambient loop | deterministic Python synthesis (`scripts/make-environment-music.py`) | original, self-generated |
| `library-ambient.wav` | Library environment | same | original, self-generated |
| `alchemy-ambient.wav` | Alchemy environment | same | original, self-generated |
| 8 effect WAVs | cues | `scripts/make-sound-kit.py`, `scripts/make-chart-focus-cue.py` | original, self-generated |
| matching `.opus` files | runtime fallback layer | encoded from the WAVs | original |
| `inner-orbit-celestial.mp3` (769 KB) | **none** — not selected by any runtime player | unknown legacy file; only tag is `encoder=Lavf61.7.103` | **unknown / unresolved** |

Confirmed:

- All 8 runtime cues ship as WAV **and** Opus, and each is named in
  `SOUND-KIT.md`.
- `components/NativeAudioControls.tsx` does not reference the legacy MP3.
- No TypeScript, JS, HTML or route source references the legacy MP3.
- `SOUND-KIT.md` already warns that the MP3 must not be distributed
  commercially until verified or removed.

## Decision

- [ ] **A (recommended)** Remove `public/assets/audio/inner-orbit-celestial.mp3`
      from the build. It is unused, and its terms cannot be established. Keep a
      copy outside the distributed tree only if the owner wants it archived.
- [ ] **B** Replace it with a generated equivalent and document that file in
      `SOUND-KIT.md`.
- [ ] **C** License it with documented terms (owner supplies source and license).

After A or B: rerun `npm run test:audio-assets`, `npm run test:audio`, and the
audio sections of `npm run test:a11y`/`test:matrix`.

## Remaining owner gates

- Perceptual listening on speakers and headphones (R-14) — headless Chromium has
  no audio output, so balance and loudness cannot be judged here.
- Final commercial-use sign-off for the generated kit.
- Decision on the legacy MP3 above.

Recorded by: reconciliation agent, 2026-12-04.
