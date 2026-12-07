# Owner Reviews and Approvals

These requests do not block work on other checklist items. Keep each milestone unchecked until its review is complete and the owner accepts it.

## External site routing update

- Approve deployment of the full app to a shared Worker host, then route the public site's Library and Alchemy links to that host. Current checks: GitHub Pages root, `/library`, and `/alchemy` return 404; the former Netlify preview redirects Library requests to Netlify team protection. The static preview on port `4198` returns 404 for direct app routes. The local app on port `4199` serves both pages and renders the Library and Alchemy interfaces in browser checks. No push or deployment occurred.
- Provide the intended public site URL if it differs from the checked addresses, so its route failures can be checked before deployment.

## IO-001 — First-Visit Celestial Threshold

- Review the local first-visit journey, responsive arch, audio controls, persistence, transition, skip/revisit flow, and preserved Soul Hub. Confirm acceptance or list corrections.
- Evidence: [IO-001 report](io-001-first-visit-threshold.md) and [browser screenshots](../verification/io-001-threshold-2026-11-25/).

## IO-002 — Persistent Celestial Avatar

- **In this tree:** the existing three generic humanoid forms and saved avatar identity remain in the Soul Hub/Journey/Blueprint/Starforge and account settings flows. The additional collectible picker is a separate owner-review preview at [`preview/io-002-033-collectible-avatar-picker.html`](../preview/io-002-033-collectible-avatar-picker.html), outside `public/`; it shows five independently selectable colors, the preserved forms plus Star Tetrahedron, Moonmoth, and Comet Fox, and the three cosmetic-tier treatments. It does not change entitlements or the existing product layouts.
- **Focused check:** `node tests/io-002-033-collectible-avatar-picker.test.mjs` passed in the disposable c800 tree, including identity/color survival through tier changes, legacy IDs/progress, keyboard selection, and reduced-motion styling. This is a VM interaction test, not a browser/device review.
- **Still unverified:** visual/browser and physical-device acceptance of this standalone picker; integration of the additional colors/forms into the account-backed identity; and any actual entitlement ownership. No such integration is represented by the preview.
- **Jon decision before product integration:** accept or request changes to the five-color palette, three additional beings, and tier appearance proposal; separately resolve the tier-benefit decisions in IO-033. This review does not block further offline-only work.
- Evidence: [IO-002 report](io-002-persistent-celestial-avatar.md), [existing browser screenshots](../verification/io-002-avatar-2026-11-25/), and the focused test above.

## IO-003 — Unified Celestial Audio Engine

- Identify source and commercial-use terms for retained `public/assets/audio/inner-orbit-celestial.mp3`, or approve removing it before public distribution. Runtime players now use original generated music.
- Listen to the original main, Library, and Alchemy ambient loops and the complete effect kit on speakers and headphones. Confirm they fit the product and may remain in the prototype. No third-party recordings or samples were used; this is not a legal clearance determination.
- Evidence: [IO-003 report](io-003-unified-celestial-audio-engine.md), [IO-004 report](io-004-original-celestial-sound-asset-kit.md), and [sound-kit provenance](../public/assets/audio/SOUND-KIT.md).

## IO-004 — Original Celestial Sound Asset Kit

- Review the original main and environment loops, selection/glimmer/focus cues, travel and arrival effects, milestone sound, and Starforge effect. Confirm mix and loudness on actual devices.
- Confirm the generated prototypes may remain in the product. Their source uses deterministic synthesis without third-party samples; no legal clearance determination is claimed.
- Evidence: [IO-004 report](io-004-original-celestial-sound-asset-kit.md), [measurements](../verification/sound-kit/), and [sound-kit provenance](../public/assets/audio/SOUND-KIT.md).

## IO-005 — Real Soul Hub Spatial Navigation

- Review the documented local journey: select, travel, arrive, preview, enter Observatory, and return to Soul Hub.
- Confirm acceptance or list corrections.
- Physical-device review remains useful additional evidence.
- Evidence: [IO-005 report](io-005-spatial-navigation.md).

## IO-006 — Eight Distinct Celestial Realms

- Complete a blind recognition review without destination labels.
- Listen to all eight realm cues on a physical device.
- Confirm acceptance or list corrections.
- Evidence: [IO-006 report](io-006-distinct-realms.md).

## IO-007 — Destination Arrival Thresholds

- Review the eight local arrival previews and confirm acceptance or list corrections.
- Evidence: [IO-007 report](io-007-arrival-thresholds.md).

## IO-008 — Soul Hub Visual Corrections

- Review the updated desktop Soul Hub.
- Check mobile and ultrawide layouts, then confirm acceptance or list corrections.
- Evidence: [IO-008 report](io-008-soul-hub-visual-corrections.md).


## IO-009 — Observatory Accuracy & Usability

- Review the calculation disclosures, repeated-reading feel, desktop chart beside readings, and mobile full-screen chart. Confirm acceptance or list corrections.
- Physical-device review remains open.
- Evidence: [IO-009 report](io-009-observatory-accuracy-usability.md).

## IO-010 — Living Three-Dimensional Natal Chart

- Review and accept chart interaction, focus presentation, 2D parity and keyboard/accessible-name behavior. Orca speech output remains unverified.
- Check usability on a physical low-GPU device; local Saver and forced-WebGL-failure checks passed.
- Listen to the combined focus cue on a physical device and confirm timing and mix.
- Evidence: [IO-010 report](io-010-living-three-dimensional-chart.md).

## IO-011 — Animated Transits Explorer

- Review date/time controls, playback speeds, aspect tolerance, selected-body readings, exact degree/orb detail, and mobile layout. Confirm acceptance or list corrections.
- The ten planetary longitudes and fixture-derived aspect orbs match Swiss Ephemeris within 1 arcminute at the checked reference instant. This does not certify every date across the full supported range.
- Evidence: [IO-011 report](io-011-animated-transits-explorer.md).

## IO-012 — Numerology Chamber Overhaul

- Review the disclosed Pythagorean mapping, treatment of Y, master-number reductions, calendar-year cycle convention, and symbolic interpretations.
- Review optional comparisons between numerology and actual calculated Sun, Moon, and rising placements. Confirm acceptance or list corrections.
- Evidence: [IO-012 report](io-012-numerology-chamber.md).

## IO-013 — Blueprint Synthesis

- Review the separation of calculated chart facts, supplied numerology, sample data, and symbolic interpretation.
- Confirm the combined reading preserves Show Me Why / How and responds to reflections and aspirations without defining the user. Confirm acceptance or list corrections.
- Evidence: [IO-013 report](io-013-blueprint-synthesis.md).

## IO-014 — Your Journey Visual Rebuild

- Review the seven growth constellations, avatar presentation, five activities per path, completion feedback, and progress reflected in the Soul Hub. Confirm acceptance or list corrections.
- Evidence: [IO-014 report](io-014-your-journey-visual-rebuild.md).

## IO-015 — Sacred Geometry System

- Review the Journey golden-ratio reference, Vesica Piscis relationship motif, sound-reactive resonator, and optional Starforge ornaments. Confirm the symbols feel deliberate and legible, or list corrections.
- Evidence: [IO-015 report](io-015-sacred-geometry-system.md).

## IO-016 — Starforge Complete Overhaul

- Review the three celestial base forms and the Soulseed, Astral Bloom, and Starlight Aura visual designs. Confirm acceptance or list changes.
- Confirm whether Astral Bloom should represent a qualifying purchase and Starlight Aura should represent active paid Pro. Current UI is a local preview only; it grants no ownership or functional access.
- Evidence: [IO-016 report](io-016-starforge-complete-overhaul.md) and [rendered captures](../verification/starforge/).

## IO-017 — The Sanctum

- Review the South Asian, West Asian, and beyond-the-binary learning wings, source selection, descriptions, visual environments, and privacy-labeled reflection.
- Identify communities or traditions that need contributor review, separate treatment, or omission before broader release. No community review is claimed.
- Confirm the boundary against simulating sacred, restricted, or community-held practices. Keep IO-017 unchecked until acceptance.
- Evidence: [IO-017 report](io-017-the-sanctum.md).

## IO-018 — Seven Centers / Chakra Experience

- Review the one-modern-map framing, Sanskrit transliterations, reflection prompts, avatar markers, and optional quiet pause.
- Confirm the chosen contemporary seven-center color/meaning map fits Inner Orbit. Historical and contemporary traditions vary; no universal account or medical claim is made.
- Keep IO-018 unchecked until acceptance.
- Evidence: [IO-018 report](io-018-seven-centers.md).

## IO-032 — Moderator account access and local Commons review

- **Existing shared-environment dependency:** no account has moderator access by default. Jon must designate moderator account IDs before any real profile moderation is enabled; configure `IO_MODERATOR_ACCOUNT_IDS` only after that decision. This is unrelated to the synthetic Commons queue below.
- **In this tree:** `preview/io-commons-forum.html` and `preview/io-commons-forum-demo.js` are a standalone, in-memory fictional preview outside public routes. `lib/commons-forum.ts` and `tests/fixtures/commons-forum-sqlite.mjs` hold the separate policy/test fixture. Member preview can report a thread/reply with a reason, block/unblock, and see deduplicated reports in a synthetic human-review queue. Reporting does not remove content. Seeking Support is hidden from guests, and the combined new-member thread/reply cap remains in the forum model/preview.
- **Focused check:** `node tests/io-commons-forum.test.mjs` passed in the disposable c800 tree, covering guest/member access, combined cap, report deduplication, block/unblock, and local human review with SQLite fixture coverage. It explicitly does not test a real route, auth, production database, or browser.
- **Still unverified:** actual signed-in identity/authorization, durable report/block storage, moderator role separation and auditability, appeal and retention policy, real guest rendering in browsers, and integration with the existing profile moderation system. This preview is not that system and no public endpoint was added.
- **Jon decision before any live integration:** choose acceptable report reasons, block behavior, review outcomes/appeal policy, and authorized reviewer model. Offline preview/test work does not wait for those choices.
- Evidence: [IO-032 moderation report](io-032-moderation-blocking.md), [Commons preview](../preview/io-commons-forum.html), [Commons focused test](../tests/io-commons-forum.test.mjs).

## IO-031/032 — Social discovery release

- Approve applying the additive public galaxy migration in the shared environment and enabling the tested social flow for real accounts.
- Confirm the public visitor scene catalog and link audience. The local version uses curated artwork and a link that anyone can open while published. Names, avatar forms and scene each have separate sharing controls. In-app blocking applies to signed-in access.
- Designate moderator accounts under the existing approval above before a public rollout. Production account recovery and independent review remain tracked under IO-031 and IO-032.

## IO-032 — Astrology methods, celebrations, and optional share-card review

- Choose whether to accept the disclosed five-aspect, fixed 6° synastry default and planets-only midpoint comparison as Inner Orbit's local method, or request changes. Astrodienst's published synastry uses half natal orbs; composite techniques vary for axes, houses, and Venus/Mercury placement. Obtain independent astrology-method review before presenting interpretations; see [connections report](io-032-connections.md).
- The optional milestone-card concept is separate from connection celebrations: `preview/io-milestone-share-cards.html` plus `lib/milestone-share-card.ts` show synthetic first-free-3D-chart and Starlight Aura avatar-achievement cards. Editable copy, generic chart art/avatar art, a canonical-host link, and explicit manual Share/Copy/Save actions are shown; there is no automatic post or live account connection.
- **Focused check:** `node tests/io-milestone-share-cards.test.mjs` passed in the disposable c800 tree, including private birth-detail/ID/payment-data checks, generic image checks, repeat-prompt suppression, and action fallback planning. This is a simulated VM/pure test, not a real share-sheet, clipboard, download, or network check.
- **Still unverified:** actual native-share/clipboard/save-image behavior on supported devices; whether the configured host and `/observatory` and `/starforge` destinations are approved and live; and any trigger tied to a real milestone/entitlement.
- **Jon decision before product integration:** approve the two milestone events, default copy, artwork treatment, and public link destinations/host. Any future sharing integration still needs privacy and product review. More offline design/testing does not require this signoff.
- Confirm whether the local planetary comparison and consent-gated fixed-category celebrations meet product expectations. Keep IO-032 unchecked until its own review and acceptance.

## IO-033 — Commerce and Entitlements decisions

- Review the proposed benefit map in [IO-033 benefit map proposal](io-033-benefit-map-proposal.md). Confirm free core access, exact paid benefits, and whether rewards start as cosmetics only.
- Approve the benefits and limits for Soulseed, permanent Astral Bloom, active Starlight Aura Pro, one-time modules, cosmetics, and sponsor-funded access. Keep every tier benefit explicit before feature gates ship.
- Choose a billing provider and confirm subscription renewal, cancellation timing, refunds, chargebacks, taxes, receipts, and required disclosures before transaction endpoints ship.
- Define Stardust earn rules, reward catalog, abuse limits, and whether rewards can grant functional modules or only cosmetics. The current 25-per-completion and 100-Stardust Lab unlock are frontend demonstrations; neither value is an approved server reward rule.
- Approve Discovery Pass eligibility, acceptable purchase evidence, and evidence retention. The roadmap proposes a 30-day sampler without a card or auto-renewal. Define referral eligibility and protections for minors before enabling real Stardust awards.
- Define sponsor verification, funded module scope, grant duration, disclosure, and revocation rules.
- Choose purchase-history retention and account-deletion behavior for receipts, chargebacks, and legal records.
- Provider research, checked November 25, 2026: [Stripe](https://stripe.com/pricing?locale=en-US) lists no setup/monthly fee and 2.9% + $0.30 for successful domestic-card transactions; recurring Billing and tax products may add costs. [Lemon Squeezy](https://www.lemonsqueezy.com/pricing) and [Paddle](https://www.paddle.com/pricing) each list 5% + $0.50 per checkout with no monthly fee and Merchant-of-Record tax handling. Lemon Squeezy documents additional fees for some international, PayPal, and subscription payments. No provider is free per transaction.
- Recommendation for review: compare the two Merchant-of-Record options first if tax handling and lower integration burden matter most. Compare Stripe if lower domestic-card processing fees matter more and Inner Orbit will own tax and billing integration. Choose only after confirming business location, supported products, customer regions, cancellation/refund terms, and total fees.
- Evidence: [IO-033 entitlement ledger](io-033-commerce-entitlements.md). This approval list does not block independent checklist work.

## IO-034 — Spirit Guide Marketplace

- **In this tree:** owner-scoped, session-checked application and offerings APIs are present at `app/api/guides/application/route.ts` and `app/api/guides/offerings/route.ts`, guarded by existing terms/policy flags. The marketplace report describes the broader gated provider, offerings, availability, reservation and review foundation. Separately, `/guides-profile-draft-preview` is a development-only synthetic editor; it stores only fictional draft examples in this browser, uses symbol placeholders (no uploads), and has a nonfunctional Publish control. It is not wired to the signed-in guide APIs. `/guides-featured-preview` is another development-only fictional review surface; it is separate from provider draft editing.
- **Focused checks:** `node tests/io-034-private-guide-profile-draft.test.mjs` and `node tests/io-034-guide-featured-rotation.test.mjs` passed in the disposable c800 tree. The first checks preview gating, local save/reload, validation and no-upload/no-network boundaries; the second checks featured-slot policy. Neither is a real signed-in browser editor test.
- **Still unverified:** actual guide-owned browser editing and persistence of price/photo fields (these are not supplied by the local synthetic editor/API model), real-browser accessibility, full marketplace release behavior, and operational/provider review. Existing feature flags keep intake/catalogue/scheduling closed unless separately configured; no live booking or payment was exercised.
- Confirm the marketplace commission before setting up payments. The roadmap proposes 20%, which supersedes the earlier 15% figure in local Guide Studio copy. No fee is applied by the preview.
- **Jon decisions before opening intake/catalogue:** jurisdiction and minimum age; provider eligibility/credential disclosure; permitted services and safety boundaries; terms, consent/privacy/retention, review/appeal/reporting rules; and authorized reviewer/catalogue release. These gates do not block additional offline editor work.
- Evidence: [IO-034 implementation report](io-034-spirit-guide-marketplace.md), [local profile draft route](../app/guides-profile-draft-preview/page.tsx), [featured preview route](../app/guides-featured-preview/page.tsx), [profile draft test](../tests/io-034-private-guide-profile-draft.test.mjs), and [rotation test](../tests/io-034-guide-featured-rotation.test.mjs).


## IO-035 — Sponsorship and Advertising

- **In this tree:** the existing homepage (`#home`) and Sponsors destination (`#supporters`) render a clearly labeled fictional local placement review from `public/app.js` and `public/styles.css`: six premium sample marks below the shared header; three quieter standard sample marks near the homepage close; Sponsors ordering of premium, standard, then separate Support Solar System donor recognition. The existing anonymous-by-default donor-recognition controls remain distinct from sponsorship. The owner-review kit is [`io-035-sponsor-outreach-kit-draft.md`](io-035-sponsor-outreach-kit-draft.md); the proposal remains [`io-035-sponsorship-advertising.md`](io-035-sponsorship-advertising.md).
- **Focused check:** `node tests/io-035-sponsor-placement-preview.test.mjs` passed in the disposable c800 tree for mark counts/order, separation, labels, preserved recognition behavior, and CSS breakpoints. It checks source/render functions, not visual desktop/mobile behavior; no browser layout review was available.
- **Important release distinction:** the sponsor layout code is in `public/app.js`, not behind a development-only route flag. Although it contains only fictional placeholders and local-review labels, it could be served if this static app were deployed. Keep it out of any release until it is removed or explicitly gated and the owner approves live placements. There are no real sponsors, links, payments, tracking, pricing offers, or revenue in this tree.
- **Still unverified:** real-browser desktop/mobile and accessibility review; live sponsor list, destination links, disclosure wording and contracts; privacy/analytics retention/consent; finance definitions and actual revenue. Existing proposal material focused Journal/Library placements, so reconcile its scope with the newer homepage/Sponsors visual preview before any release.
- **Jon decisions before any live placement:** eligible/excluded categories and sponsor selection; placement/disclosure/contract/editorial-independence terms; whether pricing or pilot/annual terms should be proposed at all (all remain unapproved options, not market facts or offers); whether a lasting founding thank-you should exist after a campaign (distinct from permanent advertising or a perpetual logo slot); and any sponsor-funded access. Privacy and finance review remain separate production dependencies. Offline work does not require these decisions.
- Evidence: [sponsor placement test](../tests/io-035-sponsor-placement-preview.test.mjs), [owner-review kit](io-035-sponsor-outreach-kit-draft.md), and [IO-035 proposal](io-035-sponsorship-advertising.md). Keep IO-035 unchecked.

## IO-036 — Expert Astrology Expansion

- Approve the advanced method set and presentation priorities before exposing more calculated chart types.
- Arrange independent astrology and astronomical calculation review for new house systems, timing techniques, and reference fixtures.
- Confirm acceptable high-latitude behavior, unknown-time limitations, export/import format and privacy, and professional-use claims.
- Evidence: [IO-036 checkpoint](io-036-expert-astrology.md). The chart export is a local data snapshot; professional verification remains open.

## Next offline checklist task — IO-037 reconciliation (not a release gate)

- `DEVELOPMENT_CHECKLIST.md` currently marks IO-037 Production Readiness **Unreconciled**. The safest next offline task is to reconcile the local candidate `IO-037-recovery.patch` against the exact current source tree, then selectively validate one code/test slice at a time; no release or owner signoff is needed to do that offline.
- The candidate patch is a local handoff artifact outside tree `c800f33528e28151f325abe9934964f48bb0c797`, not applied source. A clean apply-check against this tree currently stops at its expected `docs/io-037-production-readiness.md` path, which is absent here. Do not apply it wholesale; first recover/verify the matching report/base or split the candidate into clean, independently testable hunks.
- Evidence: [current project checklist](../DEVELOPMENT_CHECKLIST.md) and local handoff `../IO-037-recovery.patch`. This is the next safe offline task, not an owner-approval request.

## IO-019 — Threads of Unity

- Review the seven-tradition comparisons and primary sources, especially the three Vedānta schools, the Lurianic passages, and the first-person account of I-and-I. Invite tradition-grounded review where practical.
- Review the sourced historical-contact note. Dominique Stewart argues Indo-Jamaican Hindu encounters shaped early Rastafari I-n-I; confirm this qualified presentation fits the product’s approach to influence.
- Confirm scope, diagram labels, source quality, and optional browser-local reflection. Keep IO-019 unchecked until accepted.
- Evidence: [IO-019 report](io-019-threads-of-unity.md).

## IO-020 — Celestial Library Architecture

- Review the four room identities, artwork, catalogs, global search, direct routes, and optional ambient sound. Confirm acceptance or list corrections.
- Review Library layouts and controls on a physical device and with a screen reader.
- Complete historical text, translation, and artwork rights review before publication. Keep IO-020 unchecked until owner acceptance.
- Evidence: [IO-020 report](io-020-celestial-library-architecture.md).

## IO-021 — Living Tome Reading Engine

- Review cover materials, book opening, page-turn motion, and reading layout on desktop and physical mobile devices.
- Confirm selectable/searchable text, reading preferences, bookmarks, progress, multicolor highlights, and animation-free mode. Verify that saved highlights persist across visits.
- Review screen-reader access and rendering on a low-power device. Complete publication-rights review with IO-023 before release.
- Evidence: [IO-021 report](io-021-living-tome-reading-engine.md). Keep IO-021 unchecked until owner acceptance.

## IO-022 — Living Pages and Animated Illustrations

- Review the Gita battlefield illustration, interpretation labels, Krishna and Arjuna depiction, and annotations.
- Review the 3D pop-up effect and generated chime volume. Confirm reader control, animation-free behavior, and fit on physical mobile devices and with a screen reader.
- Confirm Living Pages reinforce their linked passages without altering source text or interrupting reading. Keep IO-022 unchecked until acceptance.
- Evidence: [IO-022 report](io-022-living-pages-animated-illustrations.md).

## IO-023 — Library Catalog and Publishing Rights

- Confirm intended release territories. Choose geographic controls, licensed alternatives, or publisher links where rights differ.
- Approve the 20-title candidate direction and confirm owner/contributor assignments for original Library text, covers, and artwork.
- Require edition-by-edition transcription collation, including the Telang Gita alignment and any retained Carter/Long translations.
- Resolve U.K. King James Version Crown-rights handling before public distribution outside the United States.
- Approve the link-only policy for copyrighted modern books and translations. Keep IO-023 unchecked until rights and editorial review pass.
- Evidence: [IO-023 report](io-023-library-catalog-and-rights.md).

## IO-024 — Essence Reading Companion

- After chapter summaries and passage guides cover the current catalog, review the central meanings, historical context, interpretive lenses, spoiler wording, and tradition-specific framing. Confirm acceptance or list corrections. This review does not block continued local authoring.
- Current checkpoint: all 14 books have companions, and all 262 readings have chapter summaries, passage-focus notes, and valid source-passage deep links. Review historical framing, interpretations, spoiler wording, and the new Book Detail panel. Confirm acceptance or list corrections; this review does not block other checklist work. See [IO-024 report](io-024-reading-companion.md).

## IO-025 — Original Inner Orbit Publishing

- For each of the seven titles, fill [the contributor register](io-025-contributor-register.csv) with public byline, human authors, editors, translators, reviewers, illustrators, rights holder, edition version, dated drafts, source ledger, AI-assistance record, territory, and license or permission evidence. Confirm each field against source records; do not infer authorship from product metadata.
- Assign qualified language and subject reviewers by title. Record review dates, material corrections, and unresolved disagreements before release.
- Review the seven title-specific citation gaps in [the IO-025 source register](io-025-source-register.md). Name sources and reviewers before claiming that a title is carefully reviewed.
- Assign a qualified Gnostic-studies reviewer to resolve the codex-location inconsistency noted in the [Gnostic witness audit](io-025-gnostic-witness-audit.md) and review all claim mappings and interpretations in the [claim ledger](io-025-gnostic-claim-ledger.md).
- Choose publication imprint, intended territories, release formats, and whether any edition may be sold or included in a subscription. Do not enable paid access before these terms are approved.
- Approve the qualified-review process for classical-language translation and tradition-specific commentary. No original-language translation is currently accepted.
- Evidence: [IO-025 publishing workflow](io-025-original-publishing.md). These decisions do not block independent checklist work.

## IO-026 — The Millennial Tao

- Confirm the public byline, human authors, dated drafts, and any AI-assistance record for the companion. Do not infer authorship from catalog metadata.
- Assign qualified Daoist-studies and language reviewers. Review the source references, translation-dependent wording, and contemporary interpretations, especially the wu-wei discussion.
- Confirm source-edition, commentary, and illustration rights for intended territories. Approve imprint, release formats, and whether any version may be sold or included in a subscription.
- Review the three interactive illustrations, contemporary examples, and practice wording. Confirm acceptance or list corrections; keep IO-026 unchecked until accepted.
- Evidence: [IO-026 report](io-026-the-millennial-tao.md). These decisions do not block independent checklist work.

## IO-027 — Celestial Journal

- Confirm the canonical public domain and set `NEXT_PUBLIC_SITE_URL` before public indexing. Confirm site routing supports `/journal`, `/journal/<article>`, `/robots.txt`, and `/sitemap.xml`.
- Provide the exact Search Console verification value for `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`; complete ownership verification in the account that controls the property.
- If Cloudflare Web Analytics is approved for the public host, create its site beacon and set `NEXT_PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN`. The optional integration stays disabled without the token. Provider setup requires a Cloudflare account; the documented Web Analytics product is free.
- Confirm human bylines, qualified editorial review, final article dates, and release wording. Draft authorship metadata is not a verified human credit.
- Evidence: [IO-027 report](io-027-celestial-journal.md). These decisions do not block independent checklist work.

## IO-028 — Competitor Comparison Feature Matrix

- Review the feature-status claims and U.S. price snapshot for fairness before public release. Recheck linked product pages and prices at release time.
- Evidence: [IO-028 report](io-028-competitor-comparison.md). This review does not block independent checklist work.

## IO-029 — SEO and Content Marketing Engine

- Assign individual human bylines and qualified reviewers for the seven Journal drafts. Review astrology-method and comparative-tradition claims, feature descriptions, privacy language, accessibility, and source links before release.
- Confirm the canonical public domain and route support; provide Search Console verification for `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`.
- If approved, configure the existing free Cloudflare Web Analytics beacon with `NEXT_PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN`. Do not add paid analytics or SEO tools without review.
- Review the topic plan, diagrams, noindex/sitemap gates, Search Console cadence, and the neutral competitor-comparison guide. Keep IO-029 unchecked until the articles are published and actual relevant visitor performance can be measured.
- Evidence: [IO-029 report](io-029-seo-content-engine.md). These approvals do not block independent checklist work.

## IO-030 — Inner Orbit Philosophy

- Review and approve the two-pillar mission wording, inner-spark and collective-constellation metaphors, and short site-wide footer line.
- Review the practical activity links and content guidelines for self-acceptance, empathy, boundaries, cultural difference, and grounded psychological/spiritual claims.
- Confirm that the page expresses the intended philosophy without repeating it across every destination. Keep IO-030 unchecked until accepted.
- Evidence: [IO-030 report](io-030-inner-orbit-philosophy.md). This approval does not block independent checklist work.

## IO-031 — Accounts and Persistence

- Review and accept the local account, privacy, export/deletion, profile, chart-input, progress, Library, Alchemy, and cross-context sync behavior.
- Complete independent security review before shared production use. Confirm provider configuration, migration procedure, production account/session settings, and actual recovery/log retention.
- Decide whether email verification and password recovery are required before release; neither flow currently exists.
- Review account deletion limits: browser-local guest data and cookie-owned Alchemy journeys require separate handling. Provider recovery history can retain past database state; see the retention audit in [the account safety report](library-account-safety-2026-11-23.md).
- Keep IO-031 unchecked until owner acceptance and required security/release reviews. These approvals do not block independent checklist work.
- Evidence: [IO-031 report](io-031-account-persistence.md) and [account safety report](library-account-safety-2026-11-23.md).
