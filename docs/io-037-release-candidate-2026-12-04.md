# IO-037 Release Candidate Gate Report — 2026-12-04

Status: **NOT GO**. Every locally runnable gate is green except the pre-existing
Library host-races suite; physical-device, independent-review, and owner gates
remain open.

## Candidate

| Field | Value |
|---|---|
| Base commit | `48868f2` on `combined-review` |
| Candidate | working tree (uncommitted; 57 dirty paths at baseline plus this run's fixes) |
| Node / npm | v24.22.3 / 11.19.1 |
| Preview | `http://127.0.0.1:4196` (gitignored `.local-review` copy) |
| Frozen commit | **No** — pre-existing user changes prevent a clean commit without owner direction |

Because the candidate is not a commit, this report names the exact tree state
and log directory (`verification/r35-2026-12-04/`). A true release freeze still
requires the owner to separate pre-existing work from reconciliation changes.

## Gate table

| Gate | Result | Evidence |
|---|---|---|
| Build | PASS | `build.log` |
| TypeScript (`tsc --noEmit`) | PASS, 0 errors | `tsc.log` |
| ESLint | PASS, 0 errors / 161 warnings | `lint.log` |
| `test:journal` | PASS | `test-journal.log` |
| `test:journal-content` | PASS | `test-journal-content.log` |
| `test:sitemap` | PASS | `test-sitemap.log` |
| `test:routes` | PASS, 45 routes / 0 failures | `test-routes.log` |
| `test:a11y` | PASS, 22 routes / 0 critical or serious | `test-a11y.log`, `verification/a11y-2026-12-04/axe-report.json` |
| `test:matrix` | PASS, 90/90 no document overflow (emulation, includes 720×450 200% zoom proxy) | `test-matrix.log`, `verification/device-matrix-2026-12-04/` |
| `test:firefox` | PASS, real Firefox 161, 14 routes at 1440×900 | `verification/device-matrix-2026-12-04/firefox-desktop.json` |
| `test:gpu` | PASS with caveats | `test-gpu.log`, `verification/gpu-2026-12-04.json` |
| `test:observatory` | PASS, 11/11 suites | `npm run test:observatory` |
| `test:portrait` | PASS, reading-time consistency; target owner-gated | `test-portrait.log` |
| `test:audio-assets` | PASS, every cue WAV+Opus and documented; legacy MP3 flagged | `test-audio-assets-final2.log` |
| `test:audio` | PASS, four modes persist and survive reload | `test-audio.log` |
| `check:bundle` | PASS, 422 KB main / 380 KB Observatory | `check-bundle.log` |
| Dependency licenses | PASS, no GPL/AGPL; 10 LGPL sharp/libvips and CC-BY caniuse data noted | `licenses.log` |
| Sitemap / robots | PASS, no `undefined`, homepage only | live curl |
| Security headers | Present in `next.config.ts`; not observable on the Vite preview | code review |
| `test:library` | FAIL (pre-existing) | `test-library.log` |
| Physical device matrix | NOT RUN | R-11 |
| Account cross-device acceptance | NOT RUN | R-15 |
| Independent astrology review | NOT RUN | R-16 |
| Owner acceptance | NONE | R-17 |

## Blocking gaps

1. **No frozen commit.** The working tree contains pre-existing user changes;
   the owner must decide what is part of the candidate.
2. **Library host-races suite** still fails on `Dynamic require of
   "react/jsx-runtime"` before reaching its assertions. Library is excluded
   from this reconciliation's inspection scope, so it is recorded, not fixed.
3. **3D fallback message added and asserted.** With WebGL blocked, opening a
   demo chart now shows "3D chart unavailable — showing the conventional 2D
   wheel…"; `test:gpu` fails if the notice disappears.
4. **Emulation plus desktop Firefox is not a device pass.** iPhone Safari,
   Android Chrome, iPad Safari, and low-GPU hardware remain untested.
5. **Screen reader and 200% zoom checks** are not in the automated run; Orca is
   installed but no spoken-name transcript was captured.
6. **Commerce, marketplace, sponsorship, billing, moderation IDs, chart-sync
   privacy, journal bylines, brand assets, sound rights, and the children's
   wing** remain owner-gated (R-19–R-34).

## Recent fixes included

- Sitemap `lastmod` serializer; `/profile` → `/#home`; favicon path.
- TypeScript and ESLint cleared.
- Route crawl (45 routes) and bundle budget gate.
- axe audit; `/moderation` contrast panel; landmark wrappers.
- Responsive fixes: Journal tablet audio panel, footer nav 700–1000 px.
- Observatory test runner (11 suites).
- Portrait length measurement and owner decision packet.

## Owner decision and asset evidence

- `docs/owner-decision-packets-2026-12-04.md` — R-19 to R-25, one decision
  packet per plan with options and recommended defaults.
- `docs/brand-asset-registry.md` — R-26 inventory, licenses, palette, missing
  master/reference files.
- `docs/io-035-sound-licensing-decision-2026-12-04.md` — R-27 audio inventory;
  legacy MP3 unused but unresolved.
- `docs/io-036-astrology-review-packet-2026-12-04.md` — R-16 reviewer packet
  plus five exported charts in `verification/astrology-review-2026-12-04/`.
- `docs/io-014-audio-listening-script-2026-12-04.md` — R-14 listening script.
- `docs/io-031-account-acceptance-plan-2026-12-04.md` — R-15 scenario matrix.
- `docs/io-017-owner-acceptance-sessions-2026-12-04.md` — R-17 session packet.

These files contain no owner approval; they are the inputs the owner needs to
give one.

## Verdict

**No-go for production.** The local engineering surface is green and
reproducible, but the completion rule requires physical/independent evidence
and explicit owner acceptance, neither of which exists.
