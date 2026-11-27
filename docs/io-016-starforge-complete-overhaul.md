# IO-016 — Starforge Complete Overhaul

Status: Implemented and verified locally. Owner approval of the celestial character appearance and proposed cosmetic access rules remains open. The checklist stays unchecked until acceptance.

## Acceptance coverage

- **Distinct Avatar Forge and Galaxy Forge:** Two named studios have separate controls and previews.
- **Large, live previews:** Avatar and galaxy stages update as choices change. Galaxy preview maps eight destinations around the selected celestial identity.
- **Celestial appearance:** Three selectable base forms are visible. Avatar tier frames distinguish the calm Soulseed, floral Astral Bloom, and crowned, orbital Starlight Aura. Owner review remains open.
- **Persistent customization:** Applying Galaxy Forge settings saves the visual preview in browser storage. A local browser reload retained the Rose palette and selected tier.
- **Consistency across personal pages:** A temporary Avatar 3 selection appeared in Starforge, Journey, Blueprint, and Soul Hub during route changes. The separate Galaxy preview reload check confirmed browser-local persistence.
- **Free and paid-cosmetic boundaries:** Soulseed is free. Astral Bloom is described as a planned qualifying-purchase cosmetic; Starlight Aura is described as an active-Pro cosmetic. The interface says previews do not establish ownership, payments, or functional access. No purchase or entitlement path was added.
- **Sacred geometry:** Galaxy Forge includes optional golden-spiral and Vesica Piscis decorations. These reuse the shared IO-015 geometry functions.
- **Immersive creation flow:** Tier comparison, visual preview, atmosphere and star controls, destination constellation map, and apply-to-Soul-Hub flow replace a settings-only form.

## Evidence

- `node verification/starforge/config.test.cjs` — passes legacy migration, cosmetic tier limits, retained draft values, star-density bounds, body patterns, still-motion behavior, reduced-motion CSS, and the cosmetic-only ownership boundary.
- `node --check public/starforge.js` and `node --check public/threshold.js` — pass.
- `npm run build` — passes. Existing notices remain: one client chunk exceeds 500 kB, and Vinext cannot statically classify some routes.
- `git diff --check` and `git diff --cached --check` — pass.
- Browser review on isolated local port `4200` confirmed live palette updates, apply-to-Hub, reload persistence, and Avatar 3 consistency across Starforge, Journey, Blueprint, and Soul Hub. Test selections were restored to defaults afterward.
- Prior rendered desktop and responsive captures at 390, 768, and 1440 CSS pixels remain in `verification/starforge/`; the development-only harness is not shipped.

## Approval and limits

Review the three base appearances and tier framing. Confirm whether Astral Bloom's qualifying-purchase rule and Starlight Aura's active-Pro rule match product intent, or list corrections. Local previews create no purchase or entitlement.

Customization persistence is browser-local. This evidence does not prove account sync or physical-device behavior. The existing report in `verification/starforge/README.md` also documents the 2D layered-art limit and that no full screen-reader audit was performed.

Local only. No push or deployment occurred.
