# IO-034 — Spirit Guide Marketplace

Updated November 27, 2026. Status: foundation preview; milestone remains unchecked.

## Local implementation

Replaced the static `#guides` screen's ambiguous “future destination” framing with a transparent practitioner-marketplace preview. It states that there are no real profiles, bookings, or payments. It explains what profiles should disclose, how consent and reviews should work, and where professional-care boundaries apply. Preserved the existing prewritten reflection prompt as a separately labeled private tool; it is not presented as practitioner advice or live AI.

The Explore directory now labels this destination as a marketplace preview. The page collects no personal data and has no booking, payment, practitioner application, or review controls.

## Provider data foundation

Added dormant `guide_providers` and `guide_offerings` tables in [`db/schema.ts`](../db/schema.ts) with migration [`0016_cool_carlie_cooper.sql`](../drizzle/0016_cool_carlie_cooper.sql). Both records start as drafts. Database checks require review metadata before approval, reject unknown states, and bound offering duration to 15–240 minutes. Provider account IDs are unique; review queue and provider offering indexes support later workflows. The verification reference is an opaque pointer, not a place for identity documents. No provider intake or public listing API uses these tables yet, and the migration creates no provider records.

When public listings are built, query offerings only when both offering and provider are approved. A suspended provider must disappear even if an offering retains its approved state. Reviewer IDs intentionally remain plain audit identifiers so deletion of a reviewer account cannot erase or block historical review decisions. Application intake, reviewer authorization, verification evidence storage, category rules, and listing edits still need design and approval.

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

`npm run build`, `npm run test:library`, `node tests/alchemy-api.mjs`, JavaScript syntax checks, and `git diff --check` pass for the preview. A local static server returned HTTP 200 for the homepage and new stylesheet; markup checks found the expected no-listings status. The new migration also passed an in-memory SQLite check: unreviewed approvals, unknown statuses, and invalid durations were rejected; reviewed approvals succeeded. Browser interaction and full marketplace transactions remain unverified. No provider or customer records were created; no money moved.

Next: review the product and jurisdiction decisions above. Then build an authenticated provider submission and verification queue, exact approved listings, and a server-side booking state machine. Add provider payments only after IO-033 benefit map and marketplace payment terms are approved. Keep IO-034 unchecked.
