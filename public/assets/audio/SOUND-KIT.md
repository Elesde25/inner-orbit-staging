# Inner Orbit original sound kit — IO-004

Updated November 25, 2026. Every WAV below is generated for Inner Orbit by deterministic Python synthesis. No third-party recording, sampled music, voice, external audio service, or purchased library is used. This records source provenance; it is not a legal opinion, copyright registration, or exclusive-ownership guarantee. Owner review remains open.

## Music loops

| File | Use | Length | Format | Peak / RMS |
| --- | --- | ---: | --- | ---: |
| `celestial-ambient.wav` | Main celestial ambient loop | 48 s | 24 kHz, mono, 16-bit PCM | -12 / -23.48 dBFS |
| `library-ambient.wav` | Library environment | 48 s | 24 kHz, mono, 16-bit PCM | -12 / -23.45 dBFS |
| `alchemy-ambient.wav` | Alchemy environment | 48 s | 24 kHz, mono, 16-bit PCM | -12 / -23.41 dBFS |

All loops use the same peak target, share a similar RMS level, and repeat on a 48-second period. Measured first-to-last sample deltas are -34.49 dBFS for the main loop and -32.74 dBFS for each environment loop. These are gentle prototype layers; listen on speakers and headphones before production use.

## Sound effects

| File | Use | Length | Peak ceiling |
| --- | --- | ---: | ---: |
| `crystal-selection.wav` | Crystal and Starforge choice | 0.82 s | -9.50 dBFS |
| `star-glimmer.wav` | Journey star selection | 1.05 s | -9.75 dBFS |
| `focus-whoosh.wav` | Airy focus transition | 1.65 s | -9 dBFS |
| `realm-travel.wav` | Distant-realm travel | 1.65 s | -9 dBFS |
| `gateway-arrival.wav` | Soft arrival chime | 1.90 s | -9 dBFS |
| `milestone-light.wav` | Journey milestone illumination | 2.20 s | -9 dBFS |
| `chart-focus.wav` | Combined chart-focus whoosh and chime | 2.06 s | -9.49 dBFS |
| `starforge-customize.wav` | Applied Starforge customization | 1.45 s | -9.27 dBFS |

Effects use the same 24 kHz mono 16-bit PCM format and approximately -21 to -24 dBFS RMS range. Short fade-in and fade-out envelopes reach silence at both edges. Cues use the existing separate effects volume, four listening modes, mute, and one-effect-at-a-time behavior. The static experience previews every cue; Journey star selection and Starforge choices call the corresponding effects when sound is enabled.

## Rebuild and evidence

Run `python3 scripts/make-sound-kit.py`, then `python3 scripts/make-chart-focus-cue.py`, then `python3 scripts/make-environment-music.py`. The scripts write directly to this directory and record measured output under `verification/sound-kit/`.

The main player now uses `celestial-ambient.wav`. The older `inner-orbit-celestial.mp3` remains in the folder for preservation, but runtime players no longer select it. Its source and commercial-use terms are unknown; do not distribute it commercially until verified or removed with owner approval.

No human mix acceptance or legal clearance has been claimed. Owner review and listening on actual devices remain open. See `docs/APPROVALS_NEEDED.md` and `docs/io-004-original-celestial-sound-asset-kit.md`.

- `celestial-healing.mp3` is the owner-supplied optional background track, also used in the Garden. See [Garden audio provenance](../../../docs/garden-of-wonder-audio-sources.md).
