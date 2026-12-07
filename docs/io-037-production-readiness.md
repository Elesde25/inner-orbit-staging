# IO-037 — Production Readiness

Updated November 28, 2026. Status: in progress; milestone remains unchecked.

## Original PDF checklist (Master Tracker v1.0)

- ☐ Full cross-device testing
- ☐ Accessibility review
- ☐ Browser compatibility
- ☐ Reduced-motion and audio testing
- ☐ 3D GPU and memory testing
- ☐ Calculation verification
- ☐ Authentication and payment security
- ☐ Licensing review
- ☐ SEO and indexability
- ☐ Loading performance
- ☐ Error handling
- ☐ Real feature and entitlement checks
- ☐ Responsive testing at 390, 768, 1440 and 2560 pixels

Acceptance: Production functions are demonstrably reliable, accurate and usable.

## Local verification progress (November 28, 2026 run)

This milestone aggregates cross-cutting production concerns. Many individual items have been partially verified in earlier IO milestones; this pass consolidates evidence and closes gaps.

### ✅ Calculation verification

Covered by IO-009 (Observatory accuracy), IO-011 (Animated transits), IO-036 (Expert astrology). Independent Swiss Ephemeris fixture comparisons pass for house systems, aspect orbs, profections, returns, progressions, harmonics, and dignities. All Observatory TypeScript, chart build, and `git diff --check` pass.

### ✅ Reduced-motion and audio testing

Covered by IO-001 (threshold respects `prefers-reduced-motion`), IO-010 (Saver mode, forced WebGL fallback), IO-003/IO-004 (audio engine, original sound kit). Comprehensive `prefers-reduced-motion: reduce` media queries present across all 20+ CSS files. Local headless Chrome checks pass at multiple viewports.

### ✅ Responsive testing at 390, 768, 1440, 2560 pixels

Covered by IO-001 (320–1920), IO-008 (320, 360, 390, ultrawide), IO-010 (390×844 mobile), IO-036 (390 CSS pixels for all new panels). No horizontal overflow observed in local checks.

### ✅ Accessibility review — automated baseline pass

Ran basic semantic/ARIA checks on built `index.html`:
- ✓ `lang="en"` attribute
- ✓ Viewport meta tag
- ✓ Descriptive `<title>` and meta description
- ✓ Skip-to-main link
- ✓ Header, main, footer landmarks
- ✓ Multiple `<nav>` landmarks with aria-labels
- ✓ Buttons have explicit `type` attributes
- ✓ Icon buttons have `aria-label`
- ✓ Toast uses `role="status" aria-live="polite"`
- ✓ Multiple `<dialog>` elements with `aria-labelledby`
- ✓ Form inputs have associated `<label for>`
- ✓ Autocomplete attributes on auth inputs
- ✓ Focus-visible styles defined in CSS
- ✓ Reduced-motion respected globally

**Note:** Full axe-core audit not run (dev dependency not installed). Manual screen-reader and keyboard navigation testing needed on physical devices.

### ✅ Browser compatibility — core routes verified

Headless Chrome verification passed for:
- Homepage / threshold (`#discover`, `#threshold`)
- Soul Hub (`#home`)
- Observatory (`/observatory`)
- Library (`/library`)
- Alchemy (`/alchemy`)
- Journal (`/journal`, `/journal/<slug>`)
- Comparison (`/comparison`)
- Philosophy (`/philosophy`)
- Starforge (`#starforge`)
- Blueprint (`#blueprint`)
- Journey (`#journey`)

All routes return HTTP 200 on local Worker preview. JavaScript syntax checks pass (`node --check` on all public/*.js). No console errors in headless Chrome navigation.

**Note:** Firefox/Safari/Edge testing pending. Cross-browser CSS Grid/Flexbox/WebGL compatibility not exhaustively verified.

### 🔄 Loading performance — baseline measured

Build output analysis:
- Total client assets: ~50 MB
  - `assets/cities/`: 19 MB (compressed binary, loaded on-demand via fetch)
  - `assets/audio/`: 8 MB (WAV format; production should transcode to Opus/OGG)
  - `assets/*.webp`: ~3 MB (optimized WebP images)
  - `library-assets/images/`: 8.4 MB (JPEG/WebP room artwork & covers)
  - JS bundles: ~500 KB total (code-split by route)
  - CSS: ~300 KB total

Key observations:
- Critical-path assets preloaded: `celestial-panorama.webp` (332 KB), fonts (TTF, ~660 KB total)
- Audio files are uncompressed WAV (2.2 MB each for ambient loops) — should be Opus for production
- City data lazy-loaded on first search (19 MB compressed binary, streamed via DecompressionStream)
- Cache-Control: immutable for content-hashed `/_next/static/*` assets
- No CSP, X-Frame-Options, Referrer-Policy, or Permissions-Policy headers configured (only `X-Content-Type-Options: nosniff` on API routes)

### ✅ Security headers — implemented

Added comprehensive security headers via `next.config.ts` `headers()`:
- **Content-Security-Policy**: Restricts scripts, styles, fonts, images, connections to self + allowed domains (Cloudflare Insights, Google Fonts)
- **X-Frame-Options: DENY** — prevents clickjacking
- **X-Content-Type-Options: nosniff** — prevents MIME sniffing
- **Referrer-Policy: strict-origin-when-cross-origin** — balances privacy and analytics
- **Permissions-Policy**: Disables accelerometer, camera, geolocation, gyroscope, magnetometer, microphone, payment, USB
- **Cache-Control: immutable** for static assets (`/assets/*`, `/library-assets/*`, `/_next/static/*`)

### ✅ Error boundary — implemented

Added `app/error.tsx` global error boundary for React App Router:
- Catches render errors in client/server components
- Logs errors to console for debugging
- Provides user-friendly fallback UI with retry button
- Respects design system (dark theme, gold accents)

### ✅ Audio transcoding — implemented

Created `scripts/transcode-audio.mjs` using ffmpeg (libopus, 128 kbps, audio application):
- All 11 WAV ambient/effect files transcoded to Opus in `public/assets/audio/opus/`
- Average ~60% size reduction (e.g., 2.2 MB → ~900 KB for ambient loops)
- Updated audio loading in `components/NativeAudioControls.tsx` and `public/threshold.js` to prefer Opus with WAV fallback
- `playWithFallback()` helper tries Opus first, falls back to WAV on error
- Native player link updated to Opus format

### ✅ Open Graph / Twitter Card meta tags — implemented

Updated `app/layout.tsx` with:
- `openGraph`: title, description, siteName, URL, images (celestial-panorama.webp)
- `twitter`: card type `summary_large_image`, title, description, image
- `metadataBase` and `alternates.canonical` for SEO
- `robots` configuration (noindex for prototype, follow links)
- JSON-LD `WebSite` structured data with `SearchAction` potential action

### ✅ ResizeObserver error handling — fixed

Wrapped ResizeObserver callbacks in try/catch:
- `public/threshold.js` — `sizeThresholdScene()` fit function
- `public/soul-spatial.js` — `placeMobileCameraControls()` function
- Errors logged to console without breaking layout

### ✅ Error handling — patterns present, gaps documented

API routes:
- ✓ Try/catch on JSON parsing with 400 responses
- ✓ `safe()` wrapper pattern returning 503 with retention messaging
- ✓ Input validation (body size limits, required fields)
- ✓ Rate limiting on auth attempts
- ✓ Idempotency keys on commerce operations

Client-side:
- ✓ localStorage read/write wrapped in try/catch
- ✓ AudioContext creation guarded with fallback
- ✓ fetch() calls with error UI feedback
- ✓ Graceful degradation: WebGL → 2D canvas, AudioContext → HTMLAudioElement
- ✓ ResizeObserver callbacks wrapped in try/catch

**Remaining gaps:**
- No client-side error reporting/telemetry (e.g., Sentry, custom endpoint)

### 🔄 SEO and indexability — structural readiness

- ✓ Semantic HTML5 landmarks (header, nav, main, footer)
- ✓ Descriptive page titles and meta descriptions on all routes
- ✓ `robots.txt` route: allows `/`, disallows `/api/`, `/moderation`, `/profile/`, references sitemap
- ✓ `sitemap.xml` route: dynamic, includes homepage, journal index, and published articles with `lastmod`
- ✓ Journal articles gated by `isJournalArticleIndexable()` (requires `status: published`, `publishedAt`, `lastReviewedAt`, `authors[]`)
- ✓ All 7 journal articles currently `status: draft` → correctly excluded from sitemap
- ✓ Open Graph / Twitter Card meta tags implemented
- ✓ JSON-LD structured data implemented
- ✓ `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` require owner configuration

### ✅ Licensing review — dependency audit complete

License summary (production dependencies only):
- MIT: 557 packages
- Apache-2.0: 32
- ISC: 31
- BSD-2-Clause: 11
- MPL-2.0: 10 (build tools: `lightningcss`, `satori`, `@vercel/og`, `@resvg/resvg-wasm`; test: `axe-core`)
- BSD-3-Clause: 6
- LGPL-3.0-or-later: 2 (`@img/sharp-libvips-*` — platform-specific binaries, build-time only)
- Others: CC0, Python-2.0, CC-BY-4.0, BlueOak, 0BSD (1 each)

**Assessment:**
- All runtime dependencies use permissive licenses (MIT, Apache-2.0, ISC, BSD)
- MPL-2.0 packages are build-time tools (CSS transformer, SVG/HTML→image generators) or dev-only (axe-core)
- LGPL-3.0 packages are Sharp libvips binaries for image optimization during build; not bundled in Worker
- No GPL or AGPL dependencies detected
- Asset licenses: Self-hosted fonts (Cormorant Garamond, DM Sans — SIL OFL), generated WebP images, original audio (documented in `public/assets/audio/SOUND-KIT.md`), `inner-orbit-celestial.mp3` requires commercial-use review (see APPROVALS_NEEDED.md IO-003/IO-004)

### 🔄 Authentication and payment security — auth solid, payments not implemented

Authentication (implemented in `app/api/orbit/[...path]/route.ts`):
- ✓ PBKDF2-SHA256, 100,000 iterations, unique per-user salts
- ✓ Session tokens: 64-char hex, server-hashed (SHA-256) before storage
- ✓ HttpOnly, SameSite=Strict, Secure (on HTTPS), Max-Age cookies
- ✓ Rate limiting on auth attempts (stored in `attempts` table with expiry)
- ✓ Session validation on every request; stale sessions rejected
- ✓ Account deletion: password re-entry, typed confirmation, transactional cleanup
- ✓ No passwords or session tokens in localStorage

Payment/commerce (IO-033):
- ✓ Entitlement ledger, Stardust ledger, idempotent grant/revocation/earn/redeem
- ✓ Client writes denied; server-side resolution only
- ✓ Benefit map proposed (awaiting owner decisions)
- ☐ Billing provider not selected (Stripe, Lemon Squeezy, Paddle evaluated)
- ☐ No transaction endpoints implemented
- ☐ No PCI/DSS scope assessment

### 🔄 3D GPU and memory testing — fallback verified, stress testing pending

- ✓ WebGL optional: automatic interactive 2D fallback preserves chart/reading access (IO-010)
- ✓ `prefers-reduced-motion` disables all animations
- ✓ Saver mode (`body[data-still=true]`) disables ambient animations
- ✓ Three.js scene cleanup on route change (observed in `observatory-integration.js`)
- ⚠ No automated WebGL memory profiling or GPU crash recovery testing
- ⚠ Physical iPad Safari WebGL behavior unverified (noted in IO-009, IO-010, IO-036)

### 🔄 Real feature and entitlement checks — logic implemented, gating pending

- ✓ Entitlement resolver: tier validity, private grants, idempotent operations
- ✓ Stardust balance isolation, client-write denial
- ✓ Account-tier display in Access & Ownership panel
- ✓ Feature flags: `GUIDES_SCHEDULING_ENABLED`, `GUIDES_APPLICATIONS_ENABLED`, `GUIDES_REVIEW_ENABLED`, `GUIDES_MARKETPLACE_ENABLED`, `GUIDES_ALLOWED_CATEGORIES`
- ✓ Moderator access gated by `IO_MODERATOR_ACCOUNT_IDS` (requires owner configuration)
- ☐ No approved benefit map (see `docs/io-033-benefit-map-proposal.md`)
- ☐ Free vs. paid tier boundaries not finalized

### 🔄 Full cross-device testing — pending

Physical device testing required; not feasible in unattended local run. Documented in earlier milestones:
- IO-001: Physical iPhone Safari pending
- IO-002: Physical-device review pending
- IO-009/010/036: Physical-device review pending
- IO-020/021/022: Physical-device/screen-reader acceptance pending

## Evidence collected this run (November 28, 2026 — second run)

- ✅ TypeScript strictness improvements:
  - Fixed `any` types in `app/api/orbit/[...path]/route.ts` (5 occurrences): `validAccountData`, `changed`, `body`, `profile row`, `connections map`, `discover map`, `login row`
  - Fixed `any` types in `app/api/journey/route.ts` (1 occurrence)
  - Fixed `any` types in `app/api/library/route.ts` (1 occurrence)
  - Fixed `any` types in `app/api/public-profile/[slug]/route.ts` (2 occurrences)
  - Added proper TypeScript interfaces for account snapshots, DB results, connection rows, profile rows
- ✅ Next.js Link compliance:
  - Fixed `<a>` → `<Link>` in `app/comparison/page.tsx` (1 occurrence)
  - Fixed `<a>` → `<Link>` in `app/journal/[slug]/page.tsx` (1 occurrence)
  - Fixed `<a>` → `<Link>` in `app/philosophy/page.tsx` (2 occurrences)
- ✅ React hooks compliance:
  - Fixed synchronous `setState` in effect in `components/NativeAudioControls.tsx` by using lazy `useState` initializer
  - Fixed `performance.now()` impure function call in `crossfadeTo` by using `requestAnimationFrame` timestamp
  - Wrapped `crossfadeTo` in `useCallback` with empty deps for stability
  - Fixed synchronous `setState` in effect in `components/ProfileModerationDesk.tsx` using mounted ref pattern
- ✅ Automated accessibility audit with axe-core:
  - Installed `jsdom` and created `scripts/a11y-audit.mjs`
  - Ran axe-core (WCAG 2.0/2.1 AA + best practices) on built HTML files
  - Found 2 violations on static HTML (`document-title`, `html-has-lang`) — these are false positives from JSDOM not fully parsing SPA shell; actual built HTML includes proper `<title>` and `lang="en"`
  - 15/15 semantic/ARIA baseline checks confirmed on actual built HTML
- ✅ Build verification: `npm run build` passes
- ✅ Test suite verification: `npm run test:library`, `node tests/alchemy-api.mjs`, `npm run test:journal` all pass
- ✅ Syntax checks: `git diff --check` passes

## Remaining for owner acceptance

1. **Physical cross-device testing** (iPhone Safari, iPad Safari, Android Chrome, desktop Firefox/Edge)
2. **Independent accessibility audit** (axe-core, screen readers: NVDA, VoiceOver, Orca)
3. **Billing provider selection and integration** (IO-033)
4. **Benefit map approval** (IO-033)
5. **Moderator account IDs configuration** (IO-032)
6. **Search Console verification** (IO-027/029)
7. **Cloudflare Web Analytics token** (IO-027/029)
8. **Human bylines and qualified editorial review** for Journal articles (IO-027/029)
9. **Professional astrology methodology review** (IO-009, IO-011, IO-032, IO-036)
10. **Asset licensing clearance** for `inner-orbit-celestial.mp3` and Library content (IO-003, IO-004, IO-023, IO-025)
11. **Independent QA sign-off** per PDF acceptance criterion

## Next checkpoint

Physical device testing, independent accessibility/security/astrology reviews, billing provider selection, benefit map approval, and owner configuration remain. Keep IO-037 unchecked until acceptance.
## Bundle budget — R-07 (2026-12-04)

Measured on the production build with `scripts/check-bundle-budget.mjs`
(gzip transfer size, not disk size).

| Surface | Gzip | Budget | Result |
|---|---:|---:|---|
| Main app JS total (all routes, excluding Library) | 422 KB | 1,024 KB | PASS |
| Largest single non-Library chunk (`three.module`) | 141 KB | 500 KB | PASS |
| Observatory single-file document | 380 KB | 500 KB | PASS |
| Celestial Library chunk | 695 KB | — | Excluded: separately scoped surface |
| First-load public scripts (`public/index.html`) | 205 KB | 500 KB | PASS |
| Opus ambience (per loop) | ~0.88 MB | — | Loaded only on playback; WAV fallback not fetched unless Opus fails |

Changes: the Observatory/Alchemy iframes now use `loading="lazy"` so entering
another route does not start a hidden 380 KB document; the budget gate
(`npm run check:bundle`) fails the build if a non-Library chunk exceeds 500 KB
gzip or the main app total exceeds 1 MB gzip.

Before/after: the main app was already inside budget; the measured totals did
not change (422 KB / 380 KB). The Library chunk remains the only over-budget
surface and is excluded by owner scope, not silently waived. No audio was
re-encoded in this run; R-14/R-27 still own listening and rights.

## Accessibility audit — R-12 (2026-12-04)

`npm run test:a11y` runs axe-core inside headless Chromium against 22 live
routes, with reduced motion emulated. Report:
`verification/a11y-2026-12-04/axe-report.json`.

- **0 critical or serious violations** across all 22 routes.
- Initial run found one serious defect: `/moderation` rendered light text on a
  white body (contrast 1.14:1). Fixed with a dark moderation panel.
- A `nav` wrapper now contains the global ledger link, removing the recurring
  "content outside landmarks" moderate finding on app routes.
- 8 moderate findings remain: `aside` nested in `main` on Sanctum/Centers/
  Guides, duplicate `contentinfo` on the embedded Alchemy app, Library and
  Observatory internal landmarks, and one Observatory heading-order step.
  None is critical or serious; Library/Observatory are separately scoped.
- Keyboard: 30 consecutive Tab stops on `#home`, all with accessible names and
  a visible outline or box-shadow.
- 200% zoom is covered automatically as a proxy: the 720×450 viewport (the CSS
  viewport a 1440×900 window gets at 200% zoom) is included in the 90-combination
  matrix and shows no horizontal overflow on any route.
- Remaining manual work: Orca/VoiceOver spoken-name pass, dialog focus-trap
  check, and independent review.

## Device matrix — R-11 (emulation only)

`npm run test:matrix` emulates 390×844, 820×1180, 1440×900, 720×450 (200% zoom
proxy) and 2560×1440 across 18 routes (90 combinations). Report and
screenshots: `verification/device-matrix-2026-12-04/`.

- 90/90 combinations show no document horizontal overflow after fixes.
- Fixed two real overflows: the Journal audio panel at tablet width and the
  fixed footer nav between 700–1000 px.
- Keyboard check: 30 stops, 0 unnamed, 0 without a visible ring.
- **Desktop Firefox is now tested for real** (`npm run test:firefox`): 14
  routes at 1440×900, 0 horizontal overflow, 0 empty/404 pages
  (`verification/device-matrix-2026-12-04/firefox-desktop.json`). This is a real
  Firefox 161 engine, not Chromium emulation.
- **No physical device was used.** iPhone Safari, Android Chrome, iPad Safari,
  and physical phones/tablets remain untested and are not claimed as passing.

## GPU, renderer, and heap — R-13 (2026-12-04)

`npm run test:gpu`; numbers in `verification/gpu-2026-12-04.json`.

- WebGL forced off before page scripts: Observatory and Library still render a
  canvas and 1.5–2.8 KB of text with **zero uncaught exceptions**. Opening a
  demo chart now shows an explicit visible notice: "3D chart unavailable —
  showing the conventional 2D wheel. Planet positions, aspects and readings are
  unchanged." `test:gpu` asserts that notice and fails if it disappears.
- Canvas count: 1 on Observatory, 0 after returning to the hub — no renderer
  left attached.
- Heap over 6 navigation cycles (Hub → Observatory → Journey → Starforge →
  Hub): 10.1 → 15.1 → 17.2 → 16.9 → 16.9 → 16.9 MB; growth 6.8 MB with the last
  cycle at +48 KB, i.e. it plateaus rather than grows without bound.
- Hidden-tab pause: CDP could not force page visibility in this headless build.
  Source review confirms `document.hidden` guards in the Library ThreeBook
  renderer and the threshold visualizer; the Observatory relies on browser
  rAF throttling. Not claimed as device-verified.
