# IO-032 — Consent-Based Connections

Status: Consent-based connections, opt-in discovery, mutual chart consent, consent-gated placement exchange, a local synastry/composite comparison view, and optional shared celebrations are implemented locally. IO-032 remains in progress pending independent astrology-method review and owner acceptance.

## Implemented

- Signed-in users can request a connection only from a published profile that shares at least one selected field.
- Recipients can accept or decline. Requesters can cancel pending requests. Either party can revoke an accepted connection.
- A declined requester cannot send another request; the other person may initiate a request later.
- One pending or accepted relationship can exist per account pair. Requests are limited to 10 per account per day.
- Blocking revokes pending and accepted connections. Unblocking does not restore them.
- Connection lists return only the other person's currently selected public name and avatar. They never include email, birth data, chart placements, or a full social graph.
- Migration `0008_yielding_daredevil.sql` adds connection records and enforces one active pair.

## Opt-in discovery

- Discoverability defaults off. Owners can enable it only while their profile is published and at least one public field is selected.
- Signed-in users can browse up to 20 opted-in profiles or search names they chose to share. Search requires 2–60 characters; requests are limited to 30 per hour per account.
- Discovery excludes the current user, either-direction blocks, and all pending or accepted connection pairs. Results contain only selected display names and avatars.
- The discovery control appears in public profile settings only for eligible profiles. Results link to the public profile route; discovery never exposes account IDs, email, birth data, charts, or connection status.
- Migrations `0009_lucky_black_crow.sql` and `0010_romantic_alex_wilder.sql` add the opt-in flag and discovery index.

## Per-connection chart-comparison consent

- Each accepted connection has two independent consent flags. Both default off; either person can opt in or withdraw at any time.
- A user can change only their own flag, only for an accepted connection. Pending, revoked, blocked, unrelated or unauthenticated requests cannot change consent.
- The connection list shows whether each person opted in and whether consent is mutual. Consent alone exposes no birth inputs or chart placements.
- Migration `0011_wet_greymalkin.sql` adds the two consent flags. Migration `0012_high_dormammu.sql` stores each person's placements separately for an accepted connection.

## Relationship calculation core

- `public/relationship-model.js` accepts only ten validated planetary longitudes per chart. It ignores and does not return names, dates, places, birth inputs, houses or angles.
- Synastry compares every cross-chart planet pair using the same five major aspects and aspect-distance helper as the existing chart model. Default orb is 6°; callers can select 0°–8°.
- Composite planetary positions use the shortest-arc midpoint. Exact antipodes use a deterministic lower-longitude midpoint. The output includes derived longitudes and their major aspects; it does not infer houses or angles.
- The UI labels its five-major-aspect set and 6° orb as local defaults, not universal standards. Astrodienst documents midpoint composites and a synastry approach using half natal orbs; these differences need independent review before presenting interpretations ([composite chart FAQ](https://www.astro.com/faq/fq_fh_owtype_e.htm), [partner chart FAQ](https://www.astro.com/faq/fq_fh_partner_e.htm)).
- Synthetic fixtures verify wraparound, exact aspect separation, orb bounds, midpoint behavior and privacy-minimal output. A separate seeded reference helper also matched synastry results and vector midpoints across 128 chart pairs. These checks verify geometry, not ephemeris accuracy or astrological interpretation.
- `POST /api/orbit/connection-chart-data` accepts exactly ten planetary longitudes for the signed-in owner. It rejects birth inputs and other extra fields.
- `GET /api/orbit/connection-chart-data` returns only the other person's ten placements and update time. It requires an accepted connection and both people’s current consent.
- Withdrawing consent, ending a connection, or blocking deletes saved placements. API tests cover mutual opt-in, field limits, withdrawal, connection end, and blocking.
- The Observatory now shows an explicit share action for accepted connections with mutual consent. Demo charts are excluded. A user must press Share this chart; the request sends only the ten planetary longitudes.
- View comparison fetches only the other person's placements, then shows the eight closest major synastry aspects within 6° and ten composite longitudes. It uses no birth inputs, houses or angles.
- The comparison is geometric, not an interpretation. Aspect conventions and composite methodology still need independent review. No real account chart data has been submitted or exchanged.

## Optional shared celebrations

- Migration `0013_smiling_blue_blade.sql` adds per-connection milestone consent and fixed-category celebration records.
- Either accepted connection can opt in or withdraw independently. Both consents are required before reading or sharing.
- Sharing requires a direct action and accepts only journey, reading, or practice categories. The exchange includes category, creator, and date; it excludes reflections, notes, chart data, and progress records.
- Either user's withdrawal, a block, or connection end removes the shared records. Only the creator can remove an individual celebration.
- Sharing is limited to 20 creations per user, per connection, per UTC day, with at most 100 retained celebrations per connection. Users can remove older entries to continue.
- The insert rechecks membership, mutual consent, active connection status, and block status atomically, so concurrent consent withdrawal cannot leave a new entry behind.
- `npm run test:library` covers consent gates, fixed categories, rejected notes, creator-only removal, withdrawal, disconnect, and block cleanup. No real user celebration data was exchanged.

## Verification

- `npm run test:library` passed. API coverage includes request, recipient response, decline/re-request rules, selected-field exposure, revoke, block revocation, and no connection restoration after unblock.
- `npm run test:library` also covers discovery authentication, private default, short-query rejection, explicit opt-in, case-insensitive search, selected-field exposure, block filtering, connection filtering, and hourly limits.
- `npm run test:library` verifies chart consent defaults, both-party opt-in, withdrawal, authentication, membership, accepted-state checks, and block/revoke boundaries.
- `npm run test:library` verifies placement-only exchange, rejects birth inputs, and confirms cleanup on consent withdrawal, connection end, and blocking.
- `npm run test:library` also covers celebration consent gates, fixed categories, rejected notes, creator-only removal, withdrawal, disconnect, and block cleanup.
- `npm run chart:build` builds the Observatory comparison into its served standalone bundle; `tsc --noEmit -p observatory/tsconfig.json` passes. Vite reports the two global calculation scripts as external; local HTTP and runtime checks confirm both load.
- The local preview serves `/observatory/`, `/library`, `/alchemy`, and their scripts at HTTP 200. A browser-global runtime check loads the shared math scripts and computes synastry plus all ten composite points from synthetic placements.
- `npm run build` passed and listed `/library`, `/alchemy`, and `/moderation`.
- Local preview on port `4199` served `/library` and `/alchemy`; discovery JavaScript assets returned 200 after restarting the preview against the current build. The Library room opened and rendered its catalog.
- `git diff --check` and `git diff --cached --check` pass after documentation updates.
- Build emitted existing large-chunk and route-classification warnings.
- A test-only synthetic-account cleanup now mirrors the production deletion order for report references, profile, sessions, and account. The account-deletion API did not need a change.
- No real users, production data, production migrations, push, or deployment used.

## November 25, 2026 — Shared celebrations and local preview

Added optional shared celebrations with independent default-off consent for each accepted connection. Sharing uses fixed journey, reading, or practice categories and sends only category, creator, and date. It excludes private reflections, notes, chart details, and account progress. Either user's withdrawal, a block, or connection end deletes entries; only the creator can remove one entry.

`npm run test:library` passed, including mutual-consent gates, fixed categories, note rejection, creator-only removal, withdrawal, disconnect, and block cleanup. Observatory TypeScript and staged/unstaged `git diff --check` passed. Restarted the existing local Worker preview on port `4199`; browser confirmed Library catalog and Alchemy Great Work content render. The preview had been stopped. Opening the static `public/index.html` with `file://` bypasses these native routes and their APIs. No user data was used; no push or deployment.

Added per-user/per-connection daily creation limits and a 100-entry connection cap. Celebration insertion now rechecks consent, membership, blocks, and active state in one SQL statement. API tests verify the 20-per-day response. `npm run test:library` and `npm run build` passed; build retains existing large-chunk and route-classification warnings.

## November 25, 2026 — Astrology-method reference audit

Compared the implementation with Astrodienst's published chart-method FAQs. Astrodienst draws synastry aspects with half the natal chart's orb, while the local view uses five major aspects and a disclosed fixed 6° default. Astrodienst's composite FAQ defines planetary midpoints, describes multiple axis/house methods, and notes that some styles shift Venus or Mercury by 180° to keep them near the Sun ([synastry and partner FAQ](https://www.astro.com/faq/fq_fh_partner_e.htm), [composite chart FAQ](https://www.astro.com/faq/fq_fh_compo_e.htm)).

The local model computes only planetary longitudes and major aspects; it has no houses or axes, and is not represented as a full Astrodienst-equivalent chart. Fixed orb and five-aspect defaults remain disclosed as local conventions. This reference audit does not establish an independent astrologer's review or independently validated chart-engine accuracy. Request that review before owner acceptance.

The comparison panel now states the 6° orb is a local convention and links directly to Astrodienst's synastry-orb explanation. A separate deterministic test oracle checked 128 generated chart pairs against the major-aspect and vector-midpoint calculations; all results matched. npm run test:library, npm run chart:build, Observatory TypeScript, npm run build, and staged/unstaged git diff --check pass. The math checks do not validate chart interpretation or replace an independent astrologer's review.

## Next IO-032 checkpoint

Next: request independent review of displayed astrology conventions and calculations. Keep IO-032 unchecked until all PDF acceptance criteria are met and the owner accepts them.

Moderator IDs still require owner approval before shared-environment moderation access. See [`APPROVALS_NEEDED.md`](APPROVALS_NEEDED.md).

## December 4, 2026 — Two-account social roadmap acceptance

The [Future Implementations Roadmap Addendum](https://app.notion.com/p/41e87759731b81a88cd4f5c351313eaa)
asks for free discovery, mutual friends, public galaxy visits, achievement sharing,
deep links and granular opt-in privacy. This local pass covers that row. The
broader account and relationship-astrology checklist entries remain open.

- From the Constellation Bridge, open **Discover people and manage connections**.
  A signed-in member can search without publishing a profile or opting into discovery.
  Accepted connections now link directly to one another's published profiles.
- A profile owner can share one curated galaxy scene independently of their display
  name, avatar and discoverability. Publishing still requires one complete identity
  field. A profile starts private. Visitors receive only selected fields and a theme
  key, never the owner's private Soul Hub state. Clearing the scene removes it from
  the public link. Unpublishing clears the scene and revokes the link.
- Two isolated Chrome accounts registered and used the actual browser controls at
  1440 and 390 CSS pixels against a local Worker with its own D1 state. A clean guest
  context verified the deep link. Checks passed for private browsing, discovery
  opt-in, selected fields, friend request and acceptance, mutual celebration sharing
  and withdrawal, visitor block, and guest link revocation.
- The site build, Library/account API tests, Library link tests, relationship model
  tests, and diff checks passed. The additive migration also applied to the existing
  local review database. Screenshots and the isolated runner are in
  `.local-review/social/`. Release decisions are in
  [the approval list](APPROVALS_NEEDED.md#io-031032--social-discovery-release).
