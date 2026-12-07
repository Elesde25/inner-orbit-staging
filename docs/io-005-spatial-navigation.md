# IO-005 — Real Soul Hub Spatial Navigation

Status: All listed requirements are implemented locally. Desktop browser review verified the full journey, keyboard controls, and return. Mobile touch emulation verified destination-label taps, reduced-motion arrival, animated travel with Skip, and return. Physical-device review and explicit user acceptance remain open, so IO-005 stays unchecked.

November 24, 2026 local browser recheck completed the acceptance journey: Soul Hub selection opened Observatory travel, arrival preview exposed Enter and return controls, Enter loaded the Observatory, and return restored the Hub with camera status “At your soul seat.” This meets the PDF journey criterion. User acceptance is still required before checking IO-005.

## Requirements addressed

- Replace superficial panning: layered sky, haze, horizon, foreground, and realm objects respond at different rates to bounded camera movement.
- Establish coherent spatial positions: eight destinations sit around the Soul Seat, with depth layers and perspective on the galaxy map.
- Create meaningful camera movement: pointer drag, directional buttons, arrow keys, and Home recentering move the view.
- Visibly approach selected destinations: full-screen flight starts from the chosen realm and reveals its destination scene through scale changes, moving nebula layers, and star lanes.
- Introduce convincing depth and perspective changes: realm z-layers and parallax move at distinct rates.
- Enable distant planetary travel: each of eight realms has a destination-specific approach scene and arrival preview.
- Allow returning to the Soul Seat: preview return control resets selection, camera pan, and zoom to 100%.
- Support skip and fast navigation: Skip travel ends the flight immediately; List view and direct destination links provide faster routes.
- Preserve functional links: arrival previews expose Enter and return links; existing footer and destination links remain available.
- Implement touch and keyboard alternatives: destination buttons activate with click/tap; pointer drag and on-screen directions supplement arrow and Home keys. Mobile touch emulation passed at 390×844; physical-device testing remains open.
- Respect reduced-motion settings: system preference or paused-motion setting bypasses animated flight; CSS also disables spatial animations.

## Review path

Open the Soul Hub, select the Observatory, wait for arrival, review its preview, enter the chart, then return to the Soul Hub. Desktop browser review completed this sequence. A second browser pass zoomed to 115%, traveled to Numerology, and returned to a centered 100% Soul Seat.

## Verification

- `node --check public/realm-travel.js` passed.
- `node --check public/soul-spatial.js` passed.
- `npm run build` passed. Build reported the existing large-chunk warning and route-classification notice.
- `git diff --check` passed.
- Browser review loaded `realm-travel.js?v=38` and `soul-spatial.js?v=24`; selection, flight, arrival preview, destination entry, and return were observed.
- Browser review confirmed return resets zoom from 115% to 100% and camera status to “At your soul seat.”
- Fixed mobile tap targeting: the 3D destination button plane sat behind the map outside its artwork. Destination buttons now keep a front hit plane while their contents retain realm depth. Cache version is `soul-spatial.css?v=22`.
- Restored visible keyboard camera controls and the focusable Look around handle. Keyboard ArrowLeft changed camera direction; Home recentered to “At your soul seat.”
- Adjusted desktop toolbar spacing so List view and zoom controls clear the camera controls and Look around handle. Moved the tablet Look around handle left and above the hub dock. Cache version is `discovery-ux.css?v=39`.
- Responsive layout measurements passed at 1440×1000 desktop, 900×1000 tablet, and 390×844 mobile emulation. Controls remain visible in navigation mode and clear adjacent controls.
- Mobile Chrome touch emulation at 390×844 verified taps on destination labels, the reduced-motion route, animated flight with Skip, return, and reset to 100% zoom.
- Desktop geometry checks retained the prior relative perspective sizes across all eight realms.
- Keyboard Enter activated a destination in the previous browser pass. ArrowLeft and Home keyboard controls now have fresh desktop evidence. Reduced-motion settings bypass animated flight; animated flight and Skip remain available.
- Physical-device review and explicit user acceptance remain open. Keep IO-005 unchecked until accepted.
