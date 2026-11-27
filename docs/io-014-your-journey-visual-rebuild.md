# IO-014 — Your Journey Visual Rebuild

Status: Implemented locally. Full-path browser review and focused geometry check pass. Owner acceptance remains open.

## Requirements delivered

- Replaced the earlier sparse presentation with a full-screen celestial vault containing seven distinct, selectable growth constellations.
- Preserved all seven growth paths. Each path offers five named, actionable milestones with a reflection field and an explanation of its value.
- Displayed the selected celestial avatar in the Journey sky.
- Reflected reported completion with illuminated stars, path totals, a completion message, and an animated celebration. Milestones remain open and reversible.
- Connected Journey progress to the Soul Hub, which shows the selected path and completed activities.
- Kept progress browser-local in the static preview. Stardust is identified as illustrative; symbolic themes do not gate progress.

## Evidence

- `node tests/journey-visual.test.cjs` — seven unique geometries, five milestone points per path, and valid constellation edges pass.
- Browser review on isolated local port `4327` selected all seven paths and confirmed each opens a named activity, rationale, real-world action, and reflection input.
- A synthetic completion illuminated one milestone and updated its path count. The Soul Hub then showed one completed step and the completed activity. The test milestone was reopened before closing the preview; the isolated test origin returned to `0 / 5`.
- Accessibility tree exposed the selected avatar, seven selectable path names, active milestone names, and the completed state. The local static preview used its default demo identity and did not access the regular browser origin.
- `node --check public/journey.js` and `git diff --check` — passed.

## Owner review

Review the seven distinct sky paths, avatar presentation, milestone activities, completion feedback, and Soul Hub progress reflection. Confirm acceptance or list corrections. No push or deployment occurred.
