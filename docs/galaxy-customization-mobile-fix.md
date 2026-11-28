# Galaxy customization and mobile preview repair

## Report

The owner reported that the Soul Hub did not reflect customized universe choices, showed two backgrounds, and required repeated mobile scrolling between controls and preview. The supplied screenshot showed a hard transition between backdrop scenes.

## Change

The Galaxy Forge and Soul Hub now share one sanctuary backdrop and the existing Forge environment renderer. Removed Hub-specific filters that ignored the selected illumination, background-image overlays, the duplicated pseudo-element backdrop, and the separate foreground copy of the scene. The selected geometry and sacred ornaments are no longer hidden. The effects container fills the Hub and is not faded through the later center stylesheet's mask.

At widths up to 1000 CSS pixels, a compact preview stays pinned below the header while the controls scroll. It uses a viewport-relative height, with a smaller landscape variant. Destination links remain available in the Hub; the compact customization preview omits its crowded destination map. Applying is still explicit; previewing does not grant purchases or entitlements.

## Source and validation

Patch prepared against private GitHub branch `codex/library-integration-qa`, commit `476e01dd22f78c08ecd7ab1f57b9ec32bd13eb48`. Only the four listed frontend files and this document are changed. Later commits described as local-only in Notion were not available in that remote snapshot; preserve them when integrating.

- Browser interaction checks passed in Chromium at a 1363-pixel desktop viewport and a 390 × 844 CSS-pixel embedded viewport.
- At 390 pixels, preview top remained 76 pixels during control changes and after scrolling to Apply; preview bottom was approximately 362 pixels. No horizontal overflow was observed.
- Changed palette, illumination, atmosphere, star color/density, geometry and companion through controls. Applied the choices, reloaded the frontend, and returned to the Hub.
- Preview and reloaded Hub agreed on indigo palette, clear atmosphere, flowing motion, illumination 0.35, computed hue/brightness filter, 16 rendered stars, constellation geometry markup, and moon companion.
- Hub had one Forge environment, no `::before` backdrop, no foreground scene copy, and no effects mask.
- `git diff --check` passed.

The local frontend preview used current remote text files, recovered preview assets, and the current relevant sanctuary/avatar/destination assets. It was not a full server checkout. No server build, authenticated account sync test, physical iPhone/Safari review, or landscape interaction test was performed. An unrelated Library thumbnail was unavailable in the reconstructed preview. Production remains unchanged. Review and integration are required before release.

## Files

- `public/starforge.css`
- `public/soul-vista.css`
- `public/soul-spatial.css`
- `public/index.html` (stylesheet cache versions)
