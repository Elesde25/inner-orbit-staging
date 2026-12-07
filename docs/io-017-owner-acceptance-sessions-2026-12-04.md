# Owner Acceptance Session Packet (R-17)

Date: 2026-12-04
Status: **sessions not held.** Only the owner can accept an item. This packet is
the 24-hour pre-read and agenda; it does not record any verdict.

## Current tracker position

- 37 IO rows, no IO row marked Verified complete.
- 33 Needs verification, 3 In progress (IO-033, IO-034, IO-037), 1 Backlog
  (IO-035).
- All local engineering gates are green except the pre-existing
  `library-host-races.mjs` failure; owner-gated policy and physical/independent
  evidence remain open.

## Session 1 — IO-001 to IO-008 (threshold, avatar, audio, hub, realms)

| Item | Evidence to show |
|---|---|
| IO-001 First-visit threshold | `docs/io-001-first-visit-threshold.md`, `verification/io-001-threshold-2026-11-25/` |
| IO-002 Avatar | `docs/io-002-persistent-celestial-avatar.md` |
| IO-003 Audio engine | `docs/io-003-unified-celestial-audio-engine.md`, `npm run test:audio` |
| IO-004 Sound kit | `docs/io-004-original-celestial-sound-asset-kit.md`, `public/assets/audio/SOUND-KIT.md` |
| IO-005 Spatial navigation | `docs/io-005-spatial-navigation.md` |
| IO-006 Distinct realms | `docs/io-006-distinct-realms.md` |
| IO-007 Arrival thresholds | `docs/io-007-arrival-thresholds.md` |
| IO-008 Hub visuals | `docs/io-008-soul-hub-visual-corrections.md` |

Live walkthrough: `http://127.0.0.1:4196/#discover`; trigger each cue and the
four listening modes. Listening sign-off is R-14 (script:
`docs/io-014-audio-listening-script-2026-12-04.md`).

## Session 2 — IO-009 to IO-019 (Observatory, chart, transits, numerology, blueprint, journey, geometry, starforge, sanctum, centers, unity)

| Item | Evidence to show |
|---|---|
| IO-009 Observatory accuracy | `docs/io-009-observatory-accuracy-usability.md`, `npm run test:observatory` (11/11) |
| IO-010 3D chart | `docs/io-010-living-three-dimensional-chart.md`, `npm run test:gpu` |
| IO-011 Transits | `docs/io-011-animated-transits-explorer.md` |
| IO-012 Numerology | `docs/io-012-numerology-chamber.md` |
| IO-013 Blueprint | `docs/io-013-blueprint-synthesis.md` |
| IO-014 Journey | `docs/io-014-your-journey-visual-rebuild.md` |
| IO-015 Sacred geometry | `docs/io-015-sacred-geometry-system.md`, `node tests/sacred-geometry.test.cjs` |
| IO-016 Starforge | `docs/io-016-starforge-complete-overhaul.md` |
| IO-017 Sanctum | `docs/io-017-the-sanctum.md` |
| IO-018 Seven centers | `docs/io-018-seven-centers.md` |
| IO-019 Threads of unity | `docs/io-019-threads-of-unity.md` |

Independent astrology review is separate: `docs/io-036-astrology-review-packet-2026-12-04.md`.
Do not accept calculation claims as certified before that review.

## Session 3 — IO-027 to IO-037 (journal, comparison, SEO, philosophy, accounts, social, commerce, guides, sponsorship, expert astrology, readiness)

| Item | Evidence to show |
|---|---|
| IO-027 Journal | `docs/io-027-celestial-journal.md`, `npm run test:journal`, `test:journal-content` |
| IO-028 Comparison | `docs/io-028-competitor-comparison.md` |
| IO-029 SEO | `docs/io-029-seo-content-engine.md`, `npm run test:sitemap`, release-candidate report |
| IO-030 Philosophy | `docs/io-030-inner-orbit-philosophy.md` |
| IO-031 Accounts | `docs/io-031-account-persistence.md`, `docs/io-031-account-acceptance-plan-2026-12-04.md` |
| IO-032 Connections/moderation | `docs/io-032-connections.md`, `docs/io-032-moderation-blocking.md` |
| IO-033 Commerce | `docs/io-033-benefit-map-proposal.md`, decision packet R-19/R-20 |
| IO-034 Guides | `docs/io-034-spirit-guide-marketplace.md`, decision packet R-22 |
| IO-035 Sponsorship | `docs/io-035-sponsorship-advertising.md`, decision packet R-23 |
| IO-036 Expert astrology | `docs/io-036-expert-astrology.md`, review packet R-16 |
| IO-037 Readiness | `docs/io-037-release-candidate-2026-12-04.md`, `verification/r35-2026-12-04/` |

Library items IO-020 to IO-026 are out of inspection scope per owner direction;
their existing status is untouched.

## Session format (per batch)

1. Ten-minute recap of evidence per item.
2. Live walkthrough against the item's acceptance criteria.
3. Owner verdict per item: **Accept / Accept with corrections / Reject**.
4. Corrections recorded as bounded tasks with severity.
5. Acceptance record written immediately and mirrored to Notion the same day
   (R-18).

## Acceptance record template

```
IO-XXX / date / owner / verdict
Criteria demonstrated: ...
Evidence: docs/..., screenshots/...
Corrections: ...
Next action: ...
```

## Pre-read checklist

- [ ] Send this packet 24 hours before Session 1.
- [ ] Confirm the preview build and port 4196 are running.
- [ ] Confirm the owner-gated policy packets (R-19 to R-25) are answered or
      explicitly deferred.
- [ ] Confirm the Library scope exclusion in writing for Session 3.

Do not accept on the owner's behalf. Schedule retests for corrections.

Recorded by: reconciliation agent, 2026-12-04.
