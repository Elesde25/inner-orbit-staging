# IO-004 — Original Celestial Sound Asset Kit

Updated November 25, 2026.

## Checklist implementation

- Main celestial ambient loop: `celestial-ambient.wav`, 48 seconds.
- Environment layers: `library-ambient.wav` and `alchemy-ambient.wav`, each 48 seconds.
- Crystal and chime selection: `crystal-selection.wav`.
- Star glimmer: `star-glimmer.wav`.
- Airy focus whoosh: `focus-whoosh.wav`, 1.65 seconds.
- Distant-realm travel and arrival: `realm-travel.wav`, `gateway-arrival.wav`.
- Milestone illumination: `milestone-light.wav`.
- Starforge customization: `starforge-customize.wav`.
- Combined chart focus: `chart-focus.wav`, 2.06 seconds, composed from existing original whoosh and arrival cues.
- Static sound controls preview all effects. Journey star selection uses star glimmer; Starforge choices and applying a customization use the selection and forge cues. The native player also exposes all effects through its saved effects volume and listening modes.
- All files use 24 kHz mono 16-bit PCM WAV. Ambient loops share a -12 dBFS peak target and -23.41 to -23.48 dBFS RMS range. Short effects target approximately -21 to -24 dBFS RMS with peaks at or below -9 dBFS. Effect edges fade to silence. Loop boundary deltas are measured in the environment report.
- `scripts/make-sound-kit.py`, `scripts/make-chart-focus-cue.py`, and `scripts/make-environment-music.py` rebuild the files directly under `public/assets/audio/`. They use deterministic synthesis, oscillators, envelopes, and seeded noise; no recordings or external samples.

## Verification

Regenerated the effects, combined chart cue, and three ambient loops. The JSON reports record duration, format, peak, RMS, and source provenance. The environment report also records loop period and first-to-last sample delta. The main and both environment loops have -32.74 to -34.49 dBFS boundary deltas.

Updated the static gateway and native shared player to use `celestial-ambient.wav` as the main loop. Added effects preview entries and connected selection/glimmer/Starforge actions. The old `inner-orbit-celestial.mp3` remains preserved but is no longer used by runtime players; source and commercial-use terms remain unknown.

Isolated headless Chrome enabled Effects Only, selected Starforge customization, and played `starforge-customize.wav`; the UI reported “Playing: Starforge customization,” and the asset request completed. This confirms browser playback and local file delivery, not physical-device sound quality.

## Acceptance still open

Owner review and human listening on speakers/headphones remain open. Generated provenance does not make a legal clearance determination. The retained legacy MP3 needs verified source terms or owner approval to remove it before public distribution. Keep IO-004 unchecked until required review is complete.

Evidence: [sound-kit inventory](../public/assets/audio/SOUND-KIT.md), [effect measurements](../verification/sound-kit/measurements.json), [chart-focus measurements](../verification/sound-kit/chart-focus-measurements.json), and [loop measurements](../verification/sound-kit/environment-measurements.json). Local only; no push or deployment.
