# Account Acceptance Test Plan (R-15 / IO-031)

Date: 2026-12-04
Status: **plan ready; execution blocked on R-31 provider/email decisions and
physical-device availability.** Existing synthetic tests already cover much of
the API surface; this plan is the QA pass that turns them into accepted
evidence.

Constraint: use only a disposable local Worker/D1 and `@example.invalid`
accounts. Never touch production data. Repeat race scenarios three times.

## Environment

- Local Worker: `npm run build`, then the `npm start` Wrangler dev server with an
  isolated `.wrangler` persist directory.
- Two isolated browser profiles (separate `--user-data-dir`), plus a third for
  account switching.
- Capture: HTTP status codes, session cookie flags, D1 row counts before/after,
  and a screenshot only where a visual state matters.

## Scenario matrix

| # | Scenario | Expected result | Existing local coverage | Status |
|---|---|---|---|---|
| 1 | Register | 200, HttpOnly+Secure cookie, one `accounts` row | `tests/library-api.mjs`, `tests/journal-scenarios.mjs` | automated |
| 2 | Sign in / sign out | 200; journal/session 401 after logout; cookie revoked | `journal-scenarios.mjs` | automated |
| 3 | Profile restore in second context | display name + avatar form restored | prior two-context run in `io-031-account-persistence.md` | needs repeat |
| 4 | Birth inputs cross-context | only after birth-chart category on; recalculated chart matches | prior two-context run | needs repeat |
| 5 | Journey progress + reflections | opted-in progress restored | prior two-context run | needs repeat |
| 6 | Library reading position | restored (dependency — Library out of scope) | prior run; Library excluded | dependency |
| 7 | Alchemy journey | cookie-owned journey restored in same profile only | `tests/alchemy-api.mjs` | automated |
| 8 | Audio preference | restored when appearance/audio category on | `account-data-merge.mjs` + browser | needs repeat |
| 9 | Two tabs edit same key | three-way merge keeps both, independent keys merge, conflicts downloadable | `account-data-merge.mjs`, `library-host-races.mjs` | automated (host suite pre-existing failure) |
| 10 | Offline start, dirty cache | local copy survives; retry after session check | `library-host-races.mjs` | automated but suite currently fails to boot |
| 11 | Account switch with pending save | stale write rejected, no cross-account write | `library-api.mjs` isolation | automated |
| 12 | Sign-out with dirty edits | local copy retained; no silent server write | `library-host-races.mjs` | automated but suite currently fails to boot |
| 13 | Failed save / quota error | recoverable error, local copy intact | `library-host-races.mjs` | automated but suite currently fails to boot |
| 14 | Export then delete | export downloads; password + `DELETE` required; owned rows removed | `library-api.mjs` deletion tests | automated |
| 15 | Privacy toggle on | chosen category copied to account | `account-data-merge.mjs` | automated |
| 16 | Privacy toggle off | account records for that category removed, local kept | `account-data-merge.mjs` | automated |
| 17 | Cross-account leakage | other account sees no rows/grants/journal | `library-api.mjs`, `journal-scenarios.mjs` | automated |
| 18 | Migration rehearsal | 15 → latest migrations preserve accounts/entitlements | `tests/library-api.mjs` upgrade block | automated |
| 19 | Email verification / recovery | blocked — feature does not exist | none | **blocked (R-31)** |
| 20 | Physical device + independent profile | same results on a real phone/tablet | none | **blocked (hardware)** |

## Execution order

1. Re-run `node tests/library-api.mjs`, `node tests/journal-scenarios.mjs`,
   `node tests/account-data-merge.mjs` against a fresh D1.
2. Resolve the pre-existing `library-host-races.mjs` boot failure or record it
   as a known defect; scenarios 10–13 cannot be accepted until it runs.
3. Repeat scenarios 3–8 and 16 in two isolated browser profiles, three times.
4. Capture D1 row counts before/after deletion and privacy toggles.
5. Clean up all synthetic rows and browser profiles.
6. Append results with status codes and row counts to
   `docs/io-031-account-persistence.md`.

## Acceptance

- Every scenario passes or has a documented defect.
- No cross-account leakage.
- Deleting an account removes its owned rows.
- Offline recovery never loses the local copy.
- Evidence includes request status codes and row counts, not just screenshots.

## Known blocker

`tests/library-host-races.mjs` fails before its assertions with
`Dynamic require of "react/jsx-runtime" is not supported`. It reproduces on the
untouched preview copy, so it is pre-existing. R-15 cannot claim the
offline/dirty-cache scenarios until that harness boots.

Recorded by: reconciliation agent, 2026-12-04.

## December 6 local verification

The December 4 harness error no longer reproduces in the combined-review checkout. The complete Library suite passes, including offline startup, concurrent edits, account switching, retry, quota failure, and sign-out recovery. A new test confirms that canceling the legacy import makes no request, consenting saves only to the displayed account, and duplicate note IDs collapse while the original browser record is preserved. On a fresh local Worker/D1, a second signed-in session restored a synthetic note from the same account. A separate account had no Library snapshot. Physical-device and production account acceptance remain open.
