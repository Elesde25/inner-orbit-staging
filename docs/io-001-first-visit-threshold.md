# IO-001 — First-Visit Celestial Threshold

Updated November 27, 2026. Status: in progress; milestone remains unchecked.

## Mobile layout and portal flight — November 27, 2026

The stage had no full-width backing and targeted 72% of the viewport for the arch. On compact layouts, that left the entrance off center. The previous transition scaled the scene within its clipped section, then handed off through the normal route transition.

The compact scene now centers the arch, fills its container with a matching nebula backdrop, and fades the existing artwork into the page. The introduction uses a stable small viewport height and the fixed flight follows the dynamic viewport. Desktop retains the arch alongside the selection panel.

Enter the Portal and Begin My Journey launch the same flight. The foreground pulls away faster than the arch, then a separate rotating vortex fills the view. Discover renders beneath the overlay before it dissolves. The existing panorama preload is decoded during setup. Skip Introduction and reduced motion arrive immediately. Skip Transition and Escape end an active flight.

Isolated headless Chrome verified full-width layout and compact centering at widths from 320 to 1920 CSS pixels, including 844×390 landscape and two portrait viewport heights. A touch event on the arch button completed the flight with the Discover heading focused. The bottom button, both skip controls, avatar persistence, silence, and reduced motion passed. The build, audio channel test, and diff check passed. Physical iPhone Safari and production verification remain open.

## Previous browser acceptance checkpoint

The mobile scene previously scaled its artwork to the full 450px scene height, placing the arch crown against the viewport edge. `sizeThresholdScene()` now reserves a 20px top inset and scales the artwork to the remaining mobile scene height. Desktop sizing remains unchanged.

Headless Chromium review at 390×844 shows the complete crown, arch, and floor above the first-visit choices. A 1920×1080 review shows the complete desktop arch and gateway. Screenshots: [`mobile-390x844.png`](../verification/io-001-threshold-2026-11-25/mobile-390x844.png) and [`desktop-1920x1080.png`](../verification/io-001-threshold-2026-11-25/desktop-1920x1080.png).

In a fresh isolated browser profile, the first visit opened the threshold with three avatar choices, silence selected, music at 20%, and 78 geometric frequency bars. Selecting sound started the licensed-in-project audio at a 0.2 Web Audio gain; the visualizer reported live analysis. Selecting silence stopped playback.

Selected Avatar 1 and silence, started the cinematic transition, and used its skip control. The choice survived revisit and page reload. The Skip introduction link returned to the prior route. The timed transition also completed to Discover. Opening the Soul Hub afterward preserved its title and footer without opening a second mandatory dialog.

`node --check public/threshold.js` and `git diff --check` pass. Checks used a temporary isolated profile; no visitor preferences or progress were changed.

## Remaining acceptance

Local browser acceptance passed for first-visit completion, avatar and sound preference persistence, default audio level, live visualizer, transition, skip/revisit, duplicate-dialog avoidance, and Soul Hub preservation. Keep IO-001 unchecked until owner acceptance.
