# IO-008 — Soul Hub Visual Corrections

Status: Desktop and responsive browser review confirmed readable welcome and Creative Spark panels, distinct destination art, visible cosmic pathways, and clear navigation controls. Fixed the missing Soul Seat avatar, camera-control overlap, and mobile story-card overlap. Owner acceptance remains open, so IO-008 stays unchecked.

## Requirements audit

- Welcome panel uses a dark, high-contrast surface; its heading and supporting text read clearly over the sky.
- Creative Spark panel uses a dark opaque surface with clear text and links.
- Destination icons look crisp and distinct in the reviewed desktop view.
- The cosmic pathway remains luminous and visible behind the destination map.
- Soul Seat avatar was pushed below the visible stage by negative bottom offsets. It now appears as a transparent full-figure light form centered between destination rows, without an oval portrait frame.
- Camera direction controls moved clear of the Celestial Library card.
- Mobile camera controls now follow the welcome/story cards using observed card sizing, so wrapped text does not sit beneath controls.
- Demo labels accurately identify sample progress and interactive prototype behavior; no stale claim was found in the reviewed Hub.

## Verification

- Local desktop browser visual review at 1524×1466 confirmed the visible avatar, readable panels, distinct destination silhouettes, and clear controls.
- Browser bounds placed the avatar at `[644,573,170,195]`; camera controls at `[543,1156,146,94]`; and Celestial Library card at `[1167,959,230,252]`.
- Updated `public/discovery-ux.css` cache version to `v=40`.
- Isolated Chromium verified 320×844, 360×844, and 390×844 layouts with no horizontal overflow; camera controls begin 12px below the story card at each width. At 2560×1440, the Hub, controls, cards, and footer remain visible. Screenshots: `../verification/io-008-visual-2026-11-25/mobile.png` and `../verification/io-008-visual-2026-11-25/ultrawide.png`.
- `npm run build` passed. It reported the existing large-chunk warning and route-classification notice.
- Browser console returned no errors during the review.
- `git diff --check` passed after documentation updates.

## Remaining review

Review the Soul Hub and confirm acceptance or list corrections. Keep IO-008 unchecked until owner acceptance is recorded.
