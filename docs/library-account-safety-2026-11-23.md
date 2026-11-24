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

## Immediate third cycle — bind logout to the current account

The previous cycle guarded the client save flow but left the logout endpoint willing to revoke whichever session cookie arrived. A stale tab could submit an old account's logout after the cookie changed to another signed-in account.

Logout now requires the client to send its expected account ID. The server compares it with the identity resolved from the current HttpOnly session cookie before deleting that exact token/account pair. Missing identity returns 400; missing session returns 401; mismatch returns 409 without deleting a session or clearing the cookie. On 401/409, the client reloads current session state. Cloudflare Workers treats incoming cookies as request headers; the server continues to resolve identity from the HttpOnly cookie and uses the body only as a stale-operation guard. Reference: https://developers.cloudflare.com/workers/runtime-apis/request/ .

API regression uses two synthetic accounts, sends A's valid cookie with B's expected ID, verifies 409 and no `Set-Cookie`, confirms A remains signed in, then verifies A's matching logout succeeds. Host regression verifies the expected identity is sent after the pending save completes. `npm run test:library`, focused Library TypeScript, Worker/client build and `git diff --check` passed. Existing renderer deprecation, chunk-size and Vinext route-classification warnings remain.

Live cross-device/logout concurrency remains unverified. Offline startup, multi-tab reconnection, physical Safari, accessibility, GPU lifecycle and editorial rights remain open. No push, publication, production account access or deployment.

## Immediate fourth cycle — preserve recovery during offline startup

The next IO-031 acceptance gap was startup without a reachable session endpoint. The host intentionally avoids anonymous fallback because it cannot confirm which account owns the cached records. The error view only showed the raw network error, so users had no clear confirmation that local recovery remained untouched.

Changed boot failure status to state that local account recovery was left untouched and offer retry when connection returns. Added a real-host regression with a synthetic dirty account cache and rejected session request. It verifies no Library API request runs before session confirmation, the cached bytes remain unchanged, and retry restores the local note only after that account session succeeds.

`npm run test:library`, focused Library TypeScript, Worker/client build and `git diff --check` passed. This is a controlled hook test, not live browser or device acceptance. Multi-tab reconnection and live cross-device synchronization remain open, along with physical Safari, accessibility, GPU lifecycle and editorial review. No production data or services were accessed.

## Immediate fifth cycle — two-tab reconnect acceptance

Added a host-level multi-tab simulation using a synthetic shared account snapshot. One tab makes a local edit while an external tab advances the server revision. On focus, the Library receives a compare-and-swap conflict, merges independent local/remote notes, retries the latest revision and clears its dirty state only after the simulated save succeeds.

The focused test passed, then the full `npm run test:library` suite, focused Library TypeScript and `git diff --check` passed. This verifies the existing focus/revision-conflict path under controlled requests; it does not replace a real two-tab browser or live cross-device test. Those remain open, as do physical Safari, accessibility, GPU lifecycle and editorial review.

## Local browser acceptance — two-tab account sync

Used the existing local Worker preview at `http://127.0.0.1:4178/library` with two new in-app browser tabs. The local D1 started empty. Created a disposable account using an `.invalid` email, confirmed both tabs shared that account session, and created a synthetic Inner Ledger note in tab one. Tab two showed the note after its account refresh cycle. Signing out in tab one and reloading tab two returned it to Guest preview. No real account credentials or production records were used.

Removed the temporary account, session, Library snapshot, journal rows and login-attempt row from the local D1; all five tables returned to zero rows. Existing guest library data remained intact. This proves same-browser local preview behavior only; live cross-device, real account and physical-browser acceptance remain open.
