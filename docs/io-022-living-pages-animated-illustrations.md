# IO-022 — Living Pages and Animated Illustrations

Status: implemented and locally verified; owner review remains open. Keep the checklist unchecked until accepted.

## Requirements covered

- Retained interactive Living Pages for water, sacred geometry, Fibonacci growth, breath, and Stoic reflection.
- Connected the Bhagavad Gita battlefield illustration to Chapter 1 of the current Telang edition. Existing Chapter 1 source text remains unchanged.
- Added reusable `PopUpStoryScene` presentation. It raises the illustrated scene from a two-page book stage and offers an accessible description and contextual annotations.
- Added a short generated chime behind a user-activated control. It never plays automatically.
- Preserved reader and system reduced-motion preferences. Opening, dawn glow, and page animation remain under reader control.
- Raised the reader above the fixed site footer so lower navigation and Living Page controls stay accessible.

## Local verification — November 25, 2026

- Production build passed. Existing large-chunk and route-classification notices remain.
- `npm run test:library` passed, including Library routes, content models, passage links, account boundaries, and navigation checks.
- Local browser opened `/library?book=bhagavad-gita&chapter=telang-1`. The Living Page control appeared on the current source chapter.
- Browser review opened the Gita scene and showed the Krishna/Arjuna illustration, accessible alt text, scene-raise control, optional chime, and reader annotations.
- Activating the raise control produced the 3D book-page presentation. The chime control reported playback only after activation.
- Build/restart and route checks used the local Worker on port `4199`. Local D1 data remained intact.
- `git diff --check` and `git diff --cached --check` passed.

## Owner review needed

- Review the sacred-art depiction, annotations, and chime volume.
- Review reduced-motion behavior, physical mobile layout, and screen-reader operation.
- Confirm the experience reinforces the Chapter 1 passage without changing its text or forcing an interruption.

No production data changed. No push or deployment occurred.
