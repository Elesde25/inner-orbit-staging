# IO-003 — Unified Celestial Audio Engine

Updated November 25, 2026.

## Checklist audit

The static and native experiences now have separate music and effects buses, four listening modes, independent volume controls, immediate mute, saved preferences, and one-effect-at-a-time playback. The static experience keeps one music player across hash-route changes. The native root layout keeps one player across `/library` and `/alchemy` and crossfades between their environmental layers.

The main player now uses the original `celestial-ambient.wav` loop. The old `inner-orbit-celestial.mp3` is retained but no longer selected by runtime players; its source and commercial-use terms remain unknown. Generated music and effects are documented in `public/assets/audio/SOUND-KIT.md`. Static-homepage links to native routes still reload separate HTML and cannot share playback across that boundary.

## Implemented checkpoint: playback without Web Audio

Sound effects now fall back to native HTML audio when Web Audio is unavailable. The fallback uses the saved effects volume, stops any prior effect before starting another, handles blocked playback, and stops on mute. Existing AudioContext playback remains the preferred path.

An isolated headless Chromium session disabled both Web Audio constructors, then used trusted clicks to select Effects Only and play the arrival effect. Playback reached “Playing: Gateway arrival.” The same session selected and verified persistence for Music + Effects, Music Only, Effects Only, and Silence. The temporary profile was isolated; user browser data was untouched.

The fallback follows MDN’s autoplay guidance: start playback from an explicit user action and report when browser policy blocks playback. See [MDN Web Audio best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices).

`node --check public/threshold.js` and `git diff --check` pass. No external audio asset or dependency was added.

## Implemented checkpoint: native Library and Alchemy controls

Mounted shared music and effects controls in the native app layout. Both routes now expose the four listening modes, separate volume sliders, one-at-a-time effect previews, and immediate silence. Library and Alchemy footer links call the app router, keeping the shared layout and audio elements mounted between these two routes. Replaced `next/link` after a browser check found its click did not change routes in this Vinext build.

Ran `npm run build`; it completed with existing large-chunk and route-classification notices. Restarted the local Worker while preserving `.wrangler/state`. Both routes return HTTP 200, all referenced route assets return HTTP 200 (24 Library assets and 23 Alchemy assets), and headless Chrome renders the audio controls and page content on both routes. Browser navigation from Library to Alchemy and back kept the same music element playing, with time advancing across both transitions. `git diff --check` passes.

## Implemented checkpoint: environmental crossfade interface

Added `window.innerOrbitAudio.crossfadeTo(source, durationMs)` to the shared native player. It accepts only same-origin audio files under `/assets/audio/`, keeps both tracks playing during a bounded 150–5000 ms linear volume crossfade, and stops the old track after completion. Invalid external and out-of-directory paths are rejected. When music is paused, the next layer is selected without starting playback.

Headless Chrome verified a live transition with the existing loop under two query-tagged URLs. At 350 ms of an 1800 ms transition, both players were active at volumes 0.163 and 0.037; completion left the new layer at 0.2 and paused the old layer. Reverse transition succeeded. External-origin and unapproved-path inputs returned false. This checks engine behavior only; both URLs used the same existing music file, not distinct environmental layers.

## Route-triggered environmental crossfades — November 25, 2026

Generated separate 48-second synthetic ambient loops for Library and Alchemy, then connected route changes to the shared crossfade engine. Isolated headless Chrome selected Music Only, navigated Library → Alchemy → Library, and confirmed each destination layer reached the saved 0.2 volume while the previous layer paused. The player status reported “Environment music changed smoothly” in both directions. Clamped the initial fade fraction to zero because Chrome can deliver a frame timestamp slightly earlier than `performance.now()`; this prevents a negative first-frame volume.

Both routes and ambient WAVs return HTTP 200 from the rebuilt local Worker after restart. `npm run build`, `git diff --check`, and `git diff --cached --check` pass. Public access remains unavailable until the full app receives an approved Worker deployment; GitHub Pages returns 404 and the former Netlify preview returns 401. IO-003 remains unchecked pending owner review, source terms for `inner-orbit-celestial.mp3`, and commercial-use review of the generated layers. Static-homepage cross-navigation still reloads its separate HTML entry. Local only; no push or deployment.
