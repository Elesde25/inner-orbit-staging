# IO-037 — Offline launch-readiness baseline (2026-11-29)

## Scope and provenance

This is a fresh, disposable-checkout baseline for tree `720db0492bf7050eeeba86d3482a7c3a87c535a7`, reconstructed by applying `IO-035-sponsor-production-isolation.patch` to `3d9521057116b0fae3adfd59bea6afb9b1a6eade`. The reconstructed tree matched exactly. The active checkout was not used for edits. Checks below used the existing local `node_modules`; no dependency installation, network calls, test-data integration, or fixes were performed.

This baseline is independent of the historical Nov. 29 handoff identified as `208122e`. That handoff is **not verified on this tree**; none of its reported outcomes are carried forward as current results.

## Commands and results

| Area | Exact command | Exit | Current result |
| --- | --- | ---: | --- |
| Normal local build | `npm run build` | 0 | Build completed. Vite warned that some chunks exceed 500 kB and reported plugin timing; vinext could not statically classify some routes that use dynamic APIs. No build failure. |
| Root TypeScript | `./node_modules/.bin/tsc -p tsconfig.json --noEmit` | 2 | 47 errors. Main areas: `unknown` response/session typing across profile, moderation, and Library UI; missing `?raw` module declarations for the two static HTML imports; Observatory imports/config dependencies (`astronomy-engine`, `@tailwindcss/vite`, `vite-plugin-singlefile`). |
| Library TypeScript | `./node_modules/.bin/tsc -p tsconfig.library.json --noEmit` | 2 | 27 errors, concentrated in Library host, public-profile settings, connections, discovery, blocked profiles, and account-data settings; largely `unknown` response typing. |
| Observatory TypeScript | `./node_modules/.bin/tsc -p observatory/tsconfig.json --noEmit` | 2 | 3 unresolved imports: `astronomy-engine`, `@tailwindcss/vite`, and `vite-plugin-singlefile`. |
| ESLint | `npm run lint` | 1 | 319 diagnostics: 167 errors and 152 warnings. The largest blocking class is `@typescript-eslint/no-require-imports` in CommonJS tests/config and public UMD scripts; remaining diagnostics include React Hooks/compiler rules and other existing lint findings. No rules were disabled and no lint fixes were applied. |

These are local command results only. A successful build does not resolve the TypeScript or lint failures, nor establish production launch readiness.

## Material remaining review gates

- Resolve or explicitly disposition the current TypeScript and ESLint failures before treating those gates as clean.
- Complete real-browser, responsive, accessibility/screen-reader, and supported-device review; automated/local checks do not substitute for this review.
- Obtain the applicable owner/editorial/legal and third-party asset-rights decisions before release.
- Verify production configuration and required external service integrations/operational readiness separately; this offline run did not exercise them.

IO-037 remains open. This note records evidence and does not authorize deployment or close any release gate.
