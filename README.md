# Inner Orbit

Cinematic, responsive astrology, numerology and personal-growth frontend prototype.

## Run

Serve the `dist` directory with a static web server. `index.html` uses hash-based routes, so all destinations work on static hosting without a rewrite rule.

## Destinations

Discover, three-step birth onboarding, Personal Blueprint, Resonance Engine, Show Me Why / How, Your Journey, Expert View, Connected Universes, Spirit Guides, Stardust Rewards and Our Supporters.

## Scope

All charts, interpretations, people and rewards are clearly illustrative. There are no real payments, authentication, networking, location lookup, AI conversations or live astrological calculations. Birth details and reflection answers stay in runtime memory. Only explicitly saved journal text and demo milestone progress use browser localStorage. The Privacy & demo dialog can clear those entries.

## Design and accessibility

Purple, lavender and champagne gold; editorial Cormorant Garamond and DM Sans typography; custom cinematic artwork. Self-hosted fonts and assets, no external frontend network dependencies or analytics. Responsive layouts for narrow phones, tablet, desktop and ultrawide. Semantic controls, keyboard-accessible tabs, focus management on routing, visible focus, labeled forms, native dialog, progress element, status messaging, progressive-enhancement View Transitions, and reduced-motion support. No perpetual animation.

## Extension points

`dist/app.js` separates view functions, route definitions, state, sample placements, growth paths, chart data and interaction bindings. `dist/styles.css` contains visual tokens and responsive layouts. Add future routes to `destinations` and `views`. Add real calculation or service integrations only after replacing the sample-data contract and preserving privacy-first defaults.

## Generated asset

`dist/assets/celestial.webp` was made using the built-in image generation tool with the two supplied design references, then optimized as WebP. Prompt: a premium cinematic self-discovery website background, no text or UI, luminous human figure woven from lavender stardust and gold constellations on the right, a gold heart light and fine orbital rings, deep purple cosmos and mountain horizon, dark negative space on the left, sophisticated game key art and volumetric lighting. Fonts are Cormorant Garamond and DM Sans, originally distributed through Google Fonts.
