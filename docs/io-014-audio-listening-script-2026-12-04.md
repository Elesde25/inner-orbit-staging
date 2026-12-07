# Audio Listening and Mix Review Script (R-14)

Date: 2026-12-04
Status: **listening not performed.** Headless Chromium has no audio output; the
wiring and persistence are automated, but balance and loudness require real
speakers and headphones.

Automated pre-check (already passing): `npm run test:audio` — four modes
persist, each is the sole `aria-pressed` mode, the music slider persists, and
preferences survive reload. `npm run test:audio-assets` confirms every cue ships
as WAV + Opus and is documented.

## Setup

- Serve the build at `http://127.0.0.1:4196/journal` (the sound control is
  mounted on Journal; it is not on `#home`).
- Output 1: laptop or desktop speakers at normal listening level.
- Output 2: over-ear headphones.
- Note the device, browser, and volume level for each pass.

## Cue script

Open the Sound panel (♫ Sound) and use the cue list. For each, rate 1–5
(1 = unpleasant or unclear, 5 = clear and well balanced) and note latency,
clipping, or overlap.

| # | Cue | Route / trigger | Speakers | Headphones | Notes |
|---|---|---|---|---|---|
| 1 | Crystal selection | Starforge choice / crystal | | | |
| 2 | Star glimmer | Journey star selection | | | |
| 3 | Focus whoosh | Airy focus transition | | | |
| 4 | Realm travel | Realm navigation | | | |
| 5 | Gateway arrival | Arrival threshold | | | |
| 6 | Milestone light | Journey milestone | | | |
| 7 | Chart focus | Observatory chart action | | | |
| 8 | Starforge customize | Applied customization | | | |

## Music loops

| Loop | Route | Speakers | Headphones | Seam / loop click? |
|---|---|---|---|---|
| Celestial ambient | Hub / general | | | |
| Library ambient | `/library` | | | |
| Alchemy ambient | `/alchemy` | | | |

## Mode checks

For each mode, confirm the expected sources are audible and the other is silent:

- [ ] Music + Effects — both audible, effects not buried.
- [ ] Music Only — no cue plays.
- [ ] Effects Only — no ambient music.
- [ ] Silence — nothing plays; previous mode is remembered.

## Slider and mute

- [ ] Music slider changes only music.
- [ ] Effects slider changes only cues.
- [ ] Immediate mute works in Music + Effects.
- [ ] Preferences survive reload and route changes.

## Crossfade / overlap

- [ ] Moving between Library and Alchemy does not stack two ambience players.
- [ ] Rapid cue triggers do not overlap; the previous cue stops.
- [ ] No clipping at the loudest cue.

## Defects

| Cue / loop | Problem | Severity | Fix | Retest |
|---|---|---|---|---|
| | | | | |

## Sign-off

- [ ] All cues audible and balanced in the intended mode.
- [ ] No clipping or overlap.
- [ ] Preferences persist.
- [ ] Owner accepts the mix in writing.

Rights for the legacy MP3 are resolved separately in R-27
(`docs/io-035-sound-licensing-decision-2026-12-04.md`).

Recorded by: reconciliation agent, 2026-12-04.
