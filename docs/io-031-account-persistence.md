# IO-031 — Accounts and Persistence

Status: implemented and locally verified across synthetic browser contexts; owner, production-security, and physical-device acceptance remain open. Keep the checklist unchecked.

## Requirement coverage

| Requirement | Local implementation and evidence |
| --- | --- |
| Real authentication | Email/password registration and login use hashed passwords and HttpOnly SameSite session cookies. API tests cover authentication, logout, account isolation, and session changes. Email verification and password recovery do not exist. |
| Saved profile information | Account data stores the chosen display name and optional avatar form. The Soul Hub restores them after sign-in. Public profile sharing is separate and opt-in. |
| Birth-chart records | Birth inputs sync only after the visitor enables the birth-chart category. A same-origin Observatory bridge validates the submitted fields; another synthetic browser context restored and recalculated the chart. Calculated placements are regenerated from saved inputs, not stored as a separate chart snapshot. |
| Avatar/customization | Optional account sync covers avatar and appearance/audio preferences. Prior local two-context acceptance restored the selected form. “Use this browser’s avatar” keeps account avatar unset. |
| Reflections and milestones | Journal entries are account-owned. Opted-in progress sync includes Journey reflections and completed milestones. Prior local context acceptance restored a test-only reflection and milestone. |
| Library progress | One account-owned, revision-checked snapshot stores reading progress, bookmarks, multicolor highlights, notes, and reader preferences. Prior local context acceptance restored a reading position. |
| Audio preferences | Account sync can include the selected appearance/audio category. Prior local context acceptance restored that preference. |
| Privacy settings | Per-category opt-in controls account copies. Disabling a category removes its account records and retains local browser data. Three-way merge preserves concurrent edits as private conflict copies and honors server-side opt-out. |
| Deletion and security | Export-first UI, password re-entry, exact `DELETE`, rate limits, atomic account-row deletion, session revocation, and scoped API response are implemented and covered by isolated API tests. Browser-local guest files and cookie-owned Alchemy journey records remain separate and are disclosed. Provider recovery history can retain prior database states. |
| Cross-device sync | Separate browser storage contexts against one isolated local Worker/D1 restored profile, chart inputs, progress/reflection, Library position, avatar/audio choice, and Alchemy journey. This does not establish physical-device or production behavior. |

## Current-run checks

- `npm run build` — passed. The route list includes `/philosophy`; existing large-chunk and route-classification notices remain.
- `npm run test:library` — passed. Covers account-data merge, privacy opt-out, API isolation/deletion, stale sessions, overlapping device writes, offline startup, retry, quota failure, and Library adapters.
- `node tests/alchemy-api.mjs` — passed. Covers save, restore, cookie ownership, isolation, stale-save rejection, validation, CSRF, and erase.
- `node --input-type=module --check < public/account-sync.js` — passed.
- `node --check public/observatory-integration.js` — passed.
- `git diff --check` and `git diff --cached --check` — passed.

## Remaining acceptance

- Review the existing synthetic tests and repeat key flows on physical devices and independent browser profiles.
- Complete production D1 migration/configuration review and independent security review before a shared release.
- Confirm production provider plan, recovery-history, and log-retention settings. The local code audit cannot establish deployed settings.
- Decide whether email verification and password recovery are release requirements. They are absent today.
- Confirm account deletion wording for provider history, local guest files, and separately cookie-owned Alchemy journeys.
- Obtain owner acceptance. No production account was accessed, no production migration ran, and no push or deployment occurred.

## Dated detail

See [Library account-switch and failed-save safety](library-account-safety-2026-11-23.md) for race fixes, local two-context browser records, chart and Alchemy restoration checks, deletion scope, and provider retention audit. The checklist baseline is [the development tracker](Inner-Orbit-Master-Development-Tracker.pdf).
