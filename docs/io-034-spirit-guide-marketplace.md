# IO-034 — Spirit Guide Marketplace

Updated November 27, 2026. Status: foundation preview; milestone remains unchecked.

## Local implementation

Replaced the static `#guides` screen's ambiguous “future destination” framing with a transparent practitioner-marketplace preview. It states that there are no real profiles, bookings, or payments. It explains what profiles should disclose, how consent and reviews should work, and where professional-care boundaries apply. Preserved the existing prewritten reflection prompt as a separately labeled private tool; it is not presented as practitioner advice or live AI.

The Explore directory now labels this destination as a marketplace preview. The page collects no personal data and has no booking, payment, practitioner application, or review controls.

## Provider data foundation

Added `guide_providers` and `guide_offerings` tables in [`db/schema.ts`](../db/schema.ts) with migration [`0016_cool_carlie_cooper.sql`](../drizzle/0016_cool_carlie_cooper.sql). Both records start as drafts. Database checks require review metadata before approval, reject unknown states, and bound offering duration to 15–240 minutes. Provider account IDs are unique; review queue and provider offering indexes support later workflows. The verification reference is an opaque pointer, not a place for identity documents. The migration creates no provider records, and all intake routes remain closed by default.

Added a read-only `/api/guides` catalogue route. It returns `{ "guides": [], "available": false }` unless `GUIDES_MARKETPLACE_ENABLED` equals `true`; the binding is unset by default. When enabled later, its query returns only approved providers paired with approved offerings and complete review metadata. It excludes suspended providers and keeps account IDs, reviewer IDs, internal verification references, and review notes out of the response. The route has no booking or payment controls. A local Worker returned HTTP 200 and the disabled response.

The existing `#guides` page now loads the catalogue as a progressive enhancement. With the flag closed, its current preview remains intact. When the API reports an open directory, the page shows approved service cards with provider name, bio, qualification disclosure, description, category, and duration. It states that bookings and payments remain closed. API text enters the DOM through `textContent`, not HTML parsing. An empty approved catalogue shows a clear empty state. No price or booking controls are shown because commercial terms are still unapproved.

Added `/api/guides/review-queue` for submitted records. It is closed unless `GUIDES_REVIEW_ENABLED=true`, then requires a valid account session and membership in `IO_MODERATOR_ACCOUNT_IDS`. The latter is also used by existing profile moderation. The queue returns internal review fields only to authorized reviewers. A same-origin JSON POST permits reasoned rejection of a submitted provider or suspension of an approved provider; conditional updates reject stale decisions. It cannot approve anyone. Provider rejection atomically rejects submitted offerings. Suspension atomically pauses approved offerings so later restoration cannot silently republish them.

Added an account-owned `/api/guides/application` draft/submission route, closed unless both `GUIDES_APPLICATIONS_ENABLED=true` and `GUIDES_TERMS_VERSION` are configured. Migration [`0017_lyrical_nemesis.sql`](../drizzle/0017_lyrical_nemesis.sql) stores the accepted terms version and time. A signed-in provider can read only their own application. Same-origin JSON POSTs require explicit acceptance of the configured terms version, enforce field limits, and use conditional writes to reject concurrent or already-reviewed changes. A rejected applicant can resubmit; this clears prior review metadata and verification reference. No form calls this route, no flag or terms version is configured, and no applications have been collected. The route cannot establish age, jurisdiction, or credential validity; those policies and checks are required before opening intake.

Added account-owned `/api/guides/offerings` under the same closed intake and terms gates. Providers can save bounded drafts. Submission additionally requires an already-submitted provider application, a full service description, and a category in `GUIDES_ALLOWED_CATEGORIES`. The category allowlist is unset by default, so no offering can be submitted accidentally. Only draft or rejected offerings can be edited, and edits clear stale review metadata. SQL rechecks provider status and terms at write time. No public form, price, availability, or booking control exists.

Migration [`0018_ancient_thor_girl.sql`](../drizzle/0018_ancient_thor_girl.sql) adds an internal offering review note. Authorized reviewers can now reject submitted offerings or pause approved ones with a written reason. Both actions use conditional status updates; neither approves or republishes an offering. Rejected offerings can be revised and resubmitted by their owner, which clears the previous review note. The owner can read their own offering status, while review notes stay internal.

Reviewer IDs intentionally remain plain audit identifiers so deletion of a reviewer account cannot erase or block historical review decisions. Approval decisions, verification evidence storage, age and jurisdiction checks, category approval, listing edits, and release of all flags still need design and approval. Any future edit to public provider or offering text must reset approval until reviewed again.

## Safe product boundary

- Publish only approved providers. Display identity and qualification checks with exact scope and verification date; never imply a credential or background check that was not completed.
- Let visitors compare service scope, format, duration, price, cancellation/refund terms, and practitioner boundaries before booking.
- Keep birth details, chart data, Journal entries, and reflections private by default. Share only selected fields after a clear per-booking consent step.
- Use a double-booking-safe time hold, disclose the time zone, and create a booking only after verified payment and explicit confirmation.
- Make reviews available after completed bookings. Provide report, moderation, and appeal paths. Do not write, buy, suppress, or selectively solicit reviews.
- Disclose marketplace fees, provider payout timing, cancellation/refund rules, chargeback responsibilities, and any sponsorship before payment.
- State that spiritual guidance is not medical, mental-health, legal, or financial care. Keep crisis and outcome-guarantee claims out of provider listings.

The FTC's review rule prohibits specified fake-review practices and certain review suppression; official guidance distinguishes hosting customer reviews from promoting testimonials. [FTC rule guidance](https://www.ftc.gov/business-guidance/resources/consumer-reviews-testimonials-rule-questions-answers). Stripe Connect is one possible marketplace payment option with provider onboarding and risk-based verification; this is not a provider choice or legal review. [Stripe Connect features](https://stripe.com/connect/features).

## Open approval decisions

See [`APPROVALS_NEEDED.md`](APPROVALS_NEEDED.md#io-034--spirit-guide-marketplace). Required before collecting provider applications or accepting bookings: operating jurisdictions and minimum age; eligible service categories; credential-check rules; marketplace fee and payout model; booking, cancellation, refunds and disputes; payment provider; data consent and retention; review moderation and appeals; crisis escalation; final marketplace terms. Confirm appropriate legal and accounting review before launch.

## Verification and next checkpoint

`npm run build`, `npm run test:library`, `node tests/alchemy-api.mjs`, JavaScript syntax checks, and `git diff --check` pass for the preview. A local static server returned HTTP 200 for the homepage and new stylesheet; markup checks found the expected no-listings status. `python3 tests/guides-catalog.py` passes against migrations 0016–0018 and the actual catalogue query: only approved provider/offering pairs appear, suspended providers stay hidden, and unsafe status or duration changes fail. A local Worker returned HTTP 404 with the application flag enabled but no terms version, HTTP 401 for unsigned GET with both bindings, and HTTP 403 for cross-origin POST. `python3 tests/guides-application-api.py` passes against an isolated temporary D1 and real Worker: signed-in provider and offering submission, category rejection, immutable submitted offerings, owner denial from reviewer queue, moderator rejection, direct offering rejection and resubmission, stale-decision conflict, offering rejection with provider, direct offering pause, provider suspension, and public catalogue removal. Headless Chrome checks within that test confirmed approved cards appear before suspension and disappear afterward. A separate disabled-flag browser check retained the preview without cards. The test deletes its temporary database; no real provider records were created. Full marketplace transactions remain unverified; no money moved.

Next: design age/jurisdiction checks after owner policy decisions. Then build evidence-backed approval decisions and a server-side booking state machine. Add provider payments only after IO-033 benefit map and marketplace payment terms are approved. Keep IO-034 unchecked.
