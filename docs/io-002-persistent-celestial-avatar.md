# IO-002 — Persistent Celestial Avatar

Updated November 25, 2026.

## Scope and current behavior

The first-visit gateway offers three distinctive constellation-human forms with generic “Avatar 1,” “Avatar 2,” and “Avatar 3” labels. It has no gender questionnaire. Public profile controls and published profile copy now use the same generic labels. Stored form values remain unchanged for compatibility. The selected form is saved in the existing browser preference record.

Starforge can change the base form without resetting journey progress, saved reflections, cosmetic choices, or tier preview. The selection updates the Starforge figure, Soul Hub seat/avatar, Journey presence, Blueprint avatar, and visitor identity preview. A Soul Hub identity badge used a fixed image; it now uses the selected form. Starforge tier previews remain cosmetic demonstrations and do not create ownership or functional entitlements.

The Inner Orbit brand mark and homepage artwork stay separate from the selected personal avatar. No unrelated artwork is replaced.

## Verification

- Isolated Chromium selected each of the three forms through Starforge and checked matching front and seat assets in supported personal views.
- Verified the Soul Hub identity badge resolves to the selected front asset for each form.
- Verified a synthetic progress marker and reflection stayed unchanged while switching forms. The temporary browser profile contained test-only data; normal browser data was untouched.
- Checked all six front/seat image files exist and are non-empty.
- Updated account profile option names and public profile text to remove the remaining gendered labels. The production build passes with the updated components.
- A synthetic account-settings component check preserved the stored selection, displayed generic labels, and saved a changed form value. `npm run test:library` also passed its authenticated account-data avatar round-trip and account-isolation checks.
- Rebuilt and restarted the local Worker with its existing persistent D1 directory; `/library` and `/alchemy` remain available.
- Desktop and mobile screenshots are saved in `verification/io-002-avatar-2026-11-25/`.
- `node --check public/threshold.js` and `git diff --check` pass.

## Remaining acceptance

The synthetic settings and API checks are not a signed-in browser review on a physical device. Future tier benefits also need the IO-033 owner-approved benefit map. Base forms currently remain available across cosmetic previews; no purchase or entitlement was created. Physical-device review and explicit owner acceptance remain open, so IO-002 stays unchecked.

Local changes only. No push or deployment.
