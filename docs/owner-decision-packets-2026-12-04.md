# Owner Decision Packets — R-19 through R-25

Date: 2026-12-04
Status: **all packets open; owner decision required.** No owner-gated policy has
been implemented. Each section states current behaviour, the recommended
option, and the exact sign-off needed before the dependent build plan starts.

How to use: tick one option per row and reply with the packet IDs. Tick marks
in this file are not approval; the owner's reply is the approval record.

---

## R-19 — Benefit map and tier rules

Depends on: nothing. Blocks: R-20, R-28.

Current state (verified in the working tree): the entitlement API supports
exact keys for `tier:*`, `module:*` and `cosmetic:*` with expiry, revocation,
account isolation and fail-closed resolution. The Stardust Lab is a **demo**
counter (100 demo points, 25 per completion). No price, purchase or reward
grant is live; IO-033 remains unchecked.

Proposal on the table (`docs/io-033-benefit-map-proposal.md`): Soulseed is free
forever; paid tiers are non-transitive and grant only explicit keys; Astral
Bloom is a permanent cosmetic purchase; Pro grants only explicitly approved
benefits for the paid-through period; one-time modules and cosmetics grant
exactly their own key; Stardust rewards start cosmetic-only; sponsor-funded
access is a fixed-term module with public disclosure.

Decision:

- [ ] **A (recommended)** Approve the proposal exactly as written, with the
      core experience free, cosmetic-only tiers, and exact-key modules.
- [ ] **B** Core free, but define functional module entitlements and prices on
      a separate catalogue (owner supplies list).
- [ ] **C** Broad Pro access to everything; owner accepts that this conflicts
      with the permanent-purchase and exact-key model.

Owner must supply if A is not chosen: module catalogue, prices, reward rules,
and any sponsor-funded scope.

Sign-off needed: an approved tier × benefit × key × duration × source matrix in
`docs/io-033-benefit-map-approved.md`.

---

## R-20 — Billing provider and commerce policy

Depends on: R-19. Blocks: R-28, R-33.

Current state: no payment endpoint, key or provider configuration is present.

Known comparison (recheck at decision):

| Provider | Fee | Tax handling |
|---|---|---|
| Stripe | 2.9% + $0.30 domestic card; Billing/Tax may add cost | Inner Orbit owns tax/VAT |
| Lemon Squeezy | 5% + $0.50 per checkout | Merchant of Record |
| Paddle | 5% + $0.50 per checkout | Merchant of Record |

Decision:

- [ ] **A (recommended if tax simplicity matters)** Merchant of Record —
      Lemon Squeezy or Paddle, chosen after business-location review.
- [ ] **B** Stripe — lower domestic fees, Inner Orbit owns tax and billing.
- [ ] **C** Defer commerce; keep the current free preview and ship R-33 without
      payments.

Owner must supply: business location, customer regions, one-time vs
subscription, refund/chargeback/cancellation terms, purchase-history retention,
and required payment methods.

Sign-off needed: a written provider and terms decision. No live payment code
before R-28.

---

## R-21 — Moderation and moderator policy

Depends on: nothing. Blocks: IO-032 release, R-29 reviews.

Current state: report reasons, blocking, one appeal, and restore/uphold flow
exist. `IO_MODERATOR_ACCOUNT_IDS` is unset by default, so the review queue
denies everyone. No public social rollout has occurred.

Decision:

- [ ] **A (recommended)** Keep social features closed until the owner supplies
      moderator account IDs and approves the written policy.
- [ ] **B** Open with a named single moderator and a 72-hour appeal SLA.
- [ ] **C** Remove social/moderation surfaces from the release entirely.

Owner must supply: moderator account IDs, allowed report reasons and retained
evidence, outcomes (removal/warning/suspension/restore), appeal reviewer and
SLA, retention period, audit method, and the minors/sensitive-content rule.

Sign-off needed: `docs/io-032-moderation-policy-approved.md`, moderator list,
and a verified non-moderator denial.

---

## R-22 — Spirit Guide marketplace policy

Depends on: R-20, R-21. Blocks: R-29.

Current state: the marketplace is a labelled preview. Provider, offering, slot
and reservation tables and routes exist but are **closed by default**
(`GUIDES_MARKETPLACE_ENABLED`, `GUIDES_APPLICATIONS_ENABLED`,
`GUIDES_SCHEDULING_ENABLED`, `GUIDES_TERMS_VERSION` all unset). No booking,
payment, provider record or review exists. The roadmap says 20% commission;
older copy says 15%.

Decision:

- [ ] **A (recommended)** Keep intake closed and ship the preview only; revisit
      after commerce (R-20) and moderation (R-21).
- [ ] **B** Open a limited pilot with owner-approved providers and 15% commission.
- [ ] **C** Open a pilot with 20% commission.

Owner must supply (B/C): minimum age and jurisdictions, provider eligibility and
credential checks, permitted/prohibited services, commission, pricing,
cancellation/refund/dispute rules, session-data consent and retention, review
moderation/appeal, terms version and re-acceptance, and the approver.

Sign-off needed: `docs/io-034-marketplace-policy-approved.md` with one decision
per question and the 15% vs 20% conflict resolved.

---

## R-23 — Sponsorship policy

Depends on: R-09. Blocks: R-30.

Current state: sponsor placements are a local, fictional preview behind the
`io-035` fixture; production `public/app.js` contains no sponsor fixtures. No
sponsor mark, rate or relationship exists. The outreach kit is an internal draft
that has not been sent.

Decision:

- [ ] **A (recommended)** No sponsorship at launch; remove the preview from the
      release build and archive the kit.
- [ ] **B** Approve a founding pilot with no live marks until contracts exist.
- [ ] **C** Reject sponsorship permanently.

Owner must supply (B): eligible/excluded categories, placement surfaces,
disclosure wording, pricing model, editorial-independence terms, first-party
measurement limits, and whether sponsors may fund user access.

Sign-off needed: `docs/io-035-sponsorship-policy-approved.md` and an explicit
decision on the fictional preview.

---

## R-24 — Multi-person chart sync privacy

Depends on: R-19, R-31. Blocks: IO-036, IO-032, R-31.

Current state: saved chart collections (up to 12) live only in the browser under
`inner-orbit:chart:v1:*`. Connection comparison uses only mutually consented
placements and does not send birth details. No chart sync endpoint exists.

Decision:

- [ ] **A (recommended)** Local-only. No account sync; export/import remains the
      transfer path.
- [ ] **B** Sync the owner's own charts only, opt-in, with delete and export.
- [ ] **C** Sync multi-person comparison data with per-person consent and short
      retention.

Owner must supply (B/C): visibility, encryption at rest and in transit,
retention after disconnect/withdrawal/deletion, consent recording and
revocation, and the privacy-dialog copy.

Sign-off needed: a written decision; if B/C, a data-flow diagram, retention
table and testable rule per question.

---

## R-25 — Journal editorial and publication

Depends on: nothing. Blocks: R-32.

Current state: seven drafts exist, all `noindex`, all dated 2026-11-26, all
carrying "Individual human byline and review pending". No article has a named
human author or reviewer.

| # | Slug | Title | Review note |
|---|---|---|---|
| 1 | `read-a-birth-chart-without-a-verdict` | Read a Birth Chart Without Treating It as a Verdict | byline + review |
| 2 | `birth-chart-without-birth-time` | Birth Chart Without a Birth Time | byline + qualified review |
| 3 | `sun-moon-rising-signs-explained` | Sun, Moon, and Rising Signs | byline + qualified review |
| 4 | `natal-chart-versus-transits` | Natal Chart vs. Transits | byline + qualified review |
| 5 | `how-to-compare-astrology-apps` | How to Compare Astrology Apps | byline + qualified review |
| 6 | `wu-wei-and-stoicism-compare-with-care` | Wu-wei and Stoicism | byline + review |
| 7 | `how-to-read-source-and-companion-layers` | Source, Companion, Reflection | byline + review |

Decision:

- [ ] **A (recommended)** Publish none yet; keep all seven `noindex` until named
      authors and reviewers are supplied.
- [ ] **B** Publish in batches as each article is signed off.
- [ ] **C** Publish all seven together after review.

Owner must supply: named human author and reviewer per article, publication and
revision dates, astrology-method and comparative-tradition reviewer, canonical
public domain, Search Console/analytics approval, and batch choice.

Sign-off needed: a publication record per article and an approved batch list.

---

## Cross-cutting note

R-17 (owner acceptance) and R-36 (launch acceptance) cannot close until these
packets are answered. R-28 through R-34 stay blocked on their listed
dependencies and must not be implemented ahead of these decisions.

Recorded by: reconciliation agent, 2026-12-04.
