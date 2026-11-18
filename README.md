# Inner Orbit

Cinematic, responsive astrology, numerology and personal-growth frontend prototype.

## Run

Serve the `dist` directory with a static web server. `index.html` uses hash-based routes, so all destinations work on static hosting without a rewrite rule.

## Destinations

Cinematic arrival, Home Galaxy / Celestial Soul Hub, three-step birth onboarding, Personal Blueprint, Resonance Engine, Show Me Why / How, Your Journey, Expert View, Connected Universes, Spirit Guides, Stardust Rewards and Our Supporters.

## Scope

All charts, interpretations, people and rewards are clearly illustrative. There are no real payments, authentication, networking, location lookup, AI conversations or live astrological calculations. Birth details and reflection answers stay in runtime memory. Only explicitly saved journal text and demo milestone progress use browser localStorage. The Privacy & demo dialog can clear those entries.

## Design and accessibility

Purple, lavender and champagne gold; editorial Cormorant Garamond and DM Sans typography; custom cinematic artwork. Self-hosted fonts and assets, no external frontend network dependencies or analytics. Responsive layouts for narrow phones, tablet, desktop and ultrawide. Semantic controls, keyboard-accessible tabs, focus management on routing, visible focus, labeled forms, native dialog, progress element, status messaging, progressive-enhancement View Transitions, and reduced-motion support. Ambient starlight, a slow central orbit and gentle camera depth can be paused. Operating-system reduced-motion preferences disable spatial arrival and ambient animation.

## Home Galaxy foundation

The entry asks only for a visit-local display name; it is not authentication. A bounded, skippable 3.3-second inward transition connects the figure’s heart light to the visitor’s galaxy. Replay is available in the hub. The same first-party celestial avatar anchors entry, hub, and visitor preview. Six spatial objects open destination previews before entering the deeper prototype. Galaxy/list views, zoom/recenter, a private reflection prompt, and progress-linked Stardust are functional. Visitor preview hides the reflection prompt and local progress; it is a frontend demonstration, not a sharing mechanism.

`dist/world.js` owns the world presentation and interactions. `dist/world.css` owns the environment, motion, and responsive composition. The existing deeper features remain in `app.js` and `styles.css`.

## Validation

Syntax checks for both scripts. Browser checks at 320, 390, 768, 1365, and 2160 CSS pixel viewports, including destination previews, list mode, visitor mode, motion pause, named immediate entry, focus routing, and links back to Home Galaxy. Phone and ultrawide checks show no horizontal document overflow. All assets are local; the two environment WebP images total approximately 440 KB.

## Extension points

`dist/app.js` separates view functions, route definitions, state, sample placements, growth paths, chart data and interaction bindings. `dist/styles.css` contains visual tokens and responsive layouts. Add future routes to `destinations` and `views`. Add real calculation or service integrations only after replacing the sample-data contract and preserving privacy-first defaults.

## Generated asset

`dist/assets/celestial.webp` was made using the built-in image generation tool with the two supplied design references, then optimized as WebP. Prompt: a premium cinematic self-discovery website background, no text or UI, luminous human figure woven from lavender stardust and gold constellations on the right, a gold heart light and fine orbital rings, deep purple cosmos and mountain horizon, dark negative space on the left, sophisticated game key art and volumetric lighting. Fonts are Cormorant Garamond and DM Sans, originally distributed through Google Fonts.

### Home Galaxy environment

`dist/assets/home-galaxy.webp` was created with the built-in image generation tool and optimized as WebP. Final prompt: a spacious violet and champagne-gold spiral galaxy seen at a gentle oblique angle, intimate central gold star, flowing stardust rivers forming a personal celestial sanctuary, ink-plum space, amethyst nebula clouds, pinprick stars and subtle dimensional depth; premium cinematic game art; darker upper-left and lower corners for real interface controls; no people, architecture, lettering, UI, or foreground planets.

## Uploaded Observatory and account Soul Journal

The original static experience is preserved under `public/`. `#observatory` and `#expert` embed the uploaded React/Three.js chart; `#soul-journal` opens the shared journal. Prior chart tools remain under `#observatory-classic`. Actual chart inputs are browser-local, while explicitly saved journal questions, answers and context use account-owned D1 records.

Chart source: `observatory/`. Install its locked dependencies with `npm ci --prefix observatory`, then `npm run chart:build`. This updates the committed standalone chart under `public/observatory/`. Run the standard Sites build for the Worker and all static assets. Both sources must be committed together.

D1 schema/migrations: `db/schema.ts`, `drizzle/`. Account endpoints: `app/api/orbit/[...path]/route.ts`. Passwords use unique salts and PBKDF2-SHA256; sessions use random, server-hashed tokens in HttpOnly/SameSite cookies. Authentication attempts are throttled. Journal reads/deletes are scoped to the authenticated account. No passwords or session tokens are stored in localStorage.

`npm run test:journal` tests the actual API handler against SQLite through a D1-compatible adapter. It covers registration, login, saving, sign-out revocation, returning sessions, account separation, deletion authorization, validation and cross-origin rejection. Test accounts are ephemeral and never added to production. The uploaded calculation engine is unchanged.

Limitations: email verification and password recovery are not implemented; the UI discloses this. Journal accounts do not synchronize all existing browser-local universe progress or chart inputs. WebGL is optional: automatic interactive 2D fallback preserves chart and reading access. Hardware-backed 3D and physical iPad Safari require device QA.

## Inner Alchemy integration

The supplied seven-stage section lives in `components/alchemy/` and `app/alchemy/`. The existing `#alchemy` destination mounts it without changing other realms. `/api/journey` uses the existing D1 binding with the appended `0001_young_siren.sql` migration. Anonymous journeys are scoped to a private HttpOnly browser cookie; knowing a journey UUID does not grant access. These saves are browser-linked and distinct from Soul Journal accounts. The original local key is retained, and prior site progress is untouched.

Verification: intake and personalization, Calcination hold/release, save and refresh persistence, mobile layout, return navigation, chart panel clearance. `node tests/alchemy-api.mjs` covers server restore/erase, owner isolation, stale writes and validation. Chart changes are restricted to label-motion stabilization, transparent label textures, and measured panel clearance; calculation and interpretation code is unchanged. WebGL fallback is inspectable here; GPU animation and physical Safari still need device verification.
