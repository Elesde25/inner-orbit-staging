# Native Library integration reconciliation — November 23, 2026

## Source and scope

Main Sites project: `appgprj_6af524465a1081918f14eaccaadd3d95`, current saved version 37. Recovered main source baseline: `22a823639fecfe3a95612963afec407d7c71379b`. Local branch: `codex/library-integration-qa`. No source push, saved Site version, audience change or deployment occurred.

The main source already contained native React Library integration and account-backed persistence, introduced before this pass. Earlier Notion records saying integration was unknown were stale. The verified 136-file recovery remains an immutable comparison source in the separate `library-recovery` checkout; no replacement import was needed.

## Existing integration verified

- `/library` mounts `LibraryHost` and lazy-loaded React Library components directly, not an iframe.
- Homepage discovery and Soul Hub include Library destinations; the Library returns to `/#home`.
- All 51 Library image assets are present under `public/library-assets/images/` and copied into the production build.
- Fourteen books, 262 chapters and 3,788 unique passage IDs match the recovered catalog counts.
- Shared journal/account API and `/api/library` provide account-owned snapshots, compare-and-swap revisions, guest-local records, consent-based legacy import and recovery export. This code and local tests do not prove production or multi-device acceptance.

## Changes in this pass

Extracted pure `navigation.ts` parsing/serialization. Notebook state now participates in URL/history. Closing `?ledger=1` removes it; Back restores it and Forward closes it. Note IDs in journal backlinks initialize the corresponding Ledger note instead of always showing the list. Reader links validate book, chapter and passage membership, preserve/clamp UTF-16 offsets, and discard invalid anchors. Back/Forward clears stale page and overlay state. Explicit passage jumps within a chapter remount the reader. Pending cinematic timers are cancelled on new traversal, reader entry, history changes and unmount.

No data schema, API, migration, artwork or editorial text was changed. Invalid or missing note IDs show the notebook list; no inaccessible note is fetched by its ID alone.

## Verification

- `npm ci --ignore-scripts`: installed 699 locked packages after the packaged installer failed with `EALLOWSCRIPTS` under this host's npm policy. The available platform binaries then built and served the application successfully. No package manifest/lockfile changed.
- `node tests/library-navigation.mjs`: passed 262 chapter/passage/offset/note-link round trips, all room routes, invalid IDs, malformed and excessive offsets, and closed-notebook URL construction.
- `node tests/library-model.mjs`: passed catalog counts, unique passage IDs, independent edits, deletion preservation, conflict rejection and consent-safe legacy migration.
- `node tests/library-api.mjs`: passed actual API handlers against an isolated in-memory SQLite/D1 double: registration, cookie authentication, all Library record types, account isolation, account-switch guard, compare-and-swap conflicts, cross-origin rejection, journal bridge, deletion and logout. No production records were used.
- Focused TypeScript check of `App.tsx`, `Ledger.tsx`, `navigation.ts` and their Library imports passed.
- Full Worker/client build passed. Existing warnings remain for chunks over 500 kB and Vinext route classification.
- Browser: local guest API initialized after applying migrations to the new checkout's empty local D1 emulator only. Notebook deep link opened; closing updated URL; browser Back reopened, Forward closed, and refresh kept it closed. Library-to-Hub return and Hub-to-Library entry worked.
- Built Worker preview: direct Tao chapter 81 link rendered without replaying the cover. Phone viewport 390 × 844 used one leaf; document width was 390 pixels with no horizontal document overflow. Notebook opened and closed in the reader; desktop viewport restored. No error-level console entries were captured in the browser session.

## Known verification limits

The baseline repository-wide `npx tsc --noEmit` reports existing errors outside this change: `public/index.html?raw` lacks a declaration, the Observatory child project has uninstalled separate dependencies, and its Journal JSON values are typed as unknown. These errors were observed before the navigation edits. The focused Library TypeScript check passes; the complete repository typecheck is not claimed to pass.

No physical iPad/Safari, screen-reader audit, hardware GPU profiling, sustained account-switch race tests, live multi-device/offline merge test, full catalog editorial collation or jurisdiction-specific rights clearance was performed. Historical/translation/art rights remain a publication gate. Existing email verification/password recovery gaps remain. Do not mark full IO-020/IO-021/IO-031 or production readiness complete from this pass.

## Local preview

From the main checkout:

```bash
npm run dev -- --host 127.0.0.1 --port 4177
npm run build
npm start -- --port 4178
```

Development: http://127.0.0.1:4177/library . Built Worker: http://127.0.0.1:4178/library . Both use local D1 emulator state and depend on running processes. Local preview is not a new publication. The 4178 Worker preview was used for final reader/phone verification.

## Next checklist step

Review client account-switch/offline synchronization, then broaden integrated keyboard/touch and GPU lifecycle checks. Reconcile individual IO acceptance items against evidence rather than historical status labels. Release requires separate owner approval.
