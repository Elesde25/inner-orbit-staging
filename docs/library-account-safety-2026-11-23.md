# Library account-switch and failed-save safety

Date: November 23, 2026. First immediate scheduled work cycle. Checklist: IO-031, “Connect account persistence, Ledger and Soul Journal.” Prior local checkpoint: `7aee4949c86e90cf1fa1cf40c199d8285baeccf7`; branch remains `codex/library-integration-qa`.

## Reproduced defect

The old `boot` path checked its generation after loading the session, but not after loading the Library snapshot. Starting A, finishing B first and then completing A caused A's snapshot to replace B's state. Because persistence uses the current owner key, the older snapshot could also be written to B's local recovery cache. The new real-host regression failed before the fix with “Late A response replaced B state.” Tests use synthetic accounts, in-memory storage and controlled responses, not production data.

## Changes

- Ignore obsolete snapshot loads, background checks and errors after any account-generation change or unmount.
- Scope the in-flight write marker to its originating generation. An old write cannot block a newer account or release that account's pending-write lock.
- Bind adapter load/save closures to the host generation; reject access after invalidation.
- Capture the persistence adapter once per mounted reader in `useLibraryStore`. Old effects no longer discover and save through a later account's module-global adapter.
- Add `npm run test:library` and real React hook regression coverage. No authentication protocol, account schema, endpoint, migration, stored record format, artwork or editorial text changed.

## Verification

`npm run test:library` includes:

1. Model: catalog uniqueness, three-way merge, deletion, conflict rejection and consent-safe migration.
2. API: actual handler code against isolated SQLite/D1 doubles, including authentication, isolation, stale revision, cross-origin rejection, journal bridge and logout.
3. Navigation: 262 chapter/passage/offset/note-link round trips and invalid URL handling.
4. Host/store races: delayed account A success after B loads; delayed A failure after B succeeds; overlapping A/B writes; no stale unlock or duplicate B write; invalidated adapter rejection; failed PUT retains dirty local recovery; retry advances revision and clears dirty state; a mounted A reader cannot save through B's replacement adapter.

The original overwrite regression failed before the host fix and passed after it. The complete bounded suite, focused Library TypeScript check and Worker/client build passed after changes. Existing large-chunk and Vinext route-classification warnings remain. Full repository TypeScript baseline errors from the previous report remain outside this change.

`react-test-renderer` 19.2.6 is a development-only dependency matching React 19.2.6. Its upstream deprecation warning is visible in test output. The harness tests hooks without a browser; only the expensive reading surface is stubbed. Future test infrastructure should migrate from this deprecated renderer. No production/local personal browser data is used, and no test accounts are registered in a running service.

## Limits after first cycle

No claim of complete account security or live cross-device reliability. Browser storage quota failures, offline startup without a confirmed session, session changes during logout, network reconnection across multiple tabs, physical Safari, accessibility and GPU lifecycle need additional acceptance work. Existing auth features lack email verification/password recovery. No new browser QA was run for this logic-only patch; previous visual evidence remains in the integration report.

Changes remain local. No source push, publication, production database migration or production record access occurred. See the Notion account-persistence task and dated handoff for cycle evidence.

React's guidance on ignoring stale asynchronous results: https://react.dev/reference/react/useEffect#fetching-data-with-effects .

## Immediate second cycle — logout and storage failure

The earlier checklist recorded logout races and quota failures as open. Review found that the sign-out button awaited `sync()`, but `sync()` returned immediately when another write was already active. It could revoke the session before that write finished. Review also found that `localStorage.setItem()` quota errors escaped the adapter before account sync was scheduled.

Changed sync to share its in-flight promise within the current account generation. Sign-out now waits for the active save, refuses to revoke the session while local changes remain dirty, and remains disabled during the operation. Browser cache write failure now leaves the in-memory snapshot available and still schedules account sync; status reports when browser recovery could not be saved. Guest-only writes report that export is needed before leaving.

Added host regression cases for a simulated storage quota exception, sign-out during a deferred account save, and failed-save sign-out refusal. All passed with `npm run test:library`, along with prior account race, API, model, migration and navigation coverage. Focused Library TypeScript, Worker/client build and `git diff --check` passed. The tests confirm revocation starts only after a pending save succeeds and remains blocked after a failed save. No browser interaction is claimed for this logic-only change.

Browser `Storage.setItem()` can throw `QuotaExceededError` when storage capacity is exhausted; the code now handles failed cache writes without suppressing the independent account save. Reference: https://developer.mozilla.org/en-US/docs/Web/API/Storage/setItem .

Remaining: offline startup without a confirmed session, multi-tab reconnection, live cross-device acceptance, physical Safari, accessibility, GPU lifecycle and editorial rights. No push, publication, production data access or deployment.
