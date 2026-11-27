# IO-033 — Draft Benefit Map

Status: proposal for owner review; grants and gates remain disabled.

## Recommended boundary

Keep the core self-discovery experience available on Soulseed. Sell optional cosmetic ownership and clearly scoped add-ons. Never infer feature access from a tier label. The existing entitlement API and exact-key gate support this boundary.

## Proposed map

| Product or event | Proposed grant | Proposed duration | Gate behavior |
| --- | --- | --- | --- |
| Soulseed | No paid grant | Ongoing free access | Core Hub, basic chart, Library, Journey, and reflection access stay ungated. |
| Astral Bloom | `tier:astral-bloom` | Permanent after verified purchase | Cosmetic ownership only; grants no modules. |
| Starlight Aura Pro | `tier:starlight-aura-pro` | Paid-through period only | Pro status alone grants no module. Expose only explicitly approved Pro benefits. |
| One-time module | `module:<approved-slug>` | Permanent after verified purchase | Unlock only the matching module key. |
| Cosmetic purchase | `cosmetic:<approved-slug>` | Permanent after verified purchase | Unlock only the matching cosmetic. |
| Stardust reward | `cosmetic:<approved-slug>` | Permanent after verified reward | Start with cosmetic-only rewards. Keep earning rules, caps, and catalog disabled pending approval. |
| Sponsor-funded access | `module:<approved-slug>` | Fixed campaign term | Require verified sponsor event, public disclosure, exact module scope, and expiry. |

## Required lifecycle rules

- Require signed, verified provider events before purchase grants or revocations.
- Make duplicate events idempotent and keep provider references server-side.
- Keep subscription access through the paid-through time after cancellation; stop renewal without deleting history.
- Apply refund, chargeback, fraud, tax, receipt, retention, and account-deletion rules only after owner and qualified legal/accounting review.
- Do not convert demo Stardust counters into account rewards. Do not accept client-authored grants, balance changes, or unlock decisions.
- Fail closed when the entitlement service is unavailable. Show a recoverable access error instead of silently granting access.

## Open owner decisions

1. Approve keeping the core experience free, or name any proposed paid module.
2. Confirm Astral Bloom is a permanent cosmetic purchase and define included cosmetic assets.
3. Define Pro benefits, subscription term, price, renewal, cancellation, refund, and grace-period behavior.
4. Define module and cosmetic catalog, prices, upgrade paths, and refund effects.
5. Approve cosmetic-only Stardust rewards or specify functional rewards, earn rules, caps, and abuse handling.
6. Define sponsor eligibility, required disclosure, grant duration, and revocation.
7. Choose a payment provider after confirming business location, customer regions, product eligibility, and tax responsibilities.
8. Approve purchase-history retention and account-deletion treatment for legal records.

## Verification boundary

Existing `npm run test:library` coverage confirms guest Soulseed, exact grant resolution, expiry/revocation, account isolation, redaction, and fail-closed module checks. This proposal adds no payment endpoint, account grant, purchase, reward, feature gate, price, or production migration. Keep IO-033 unchecked until approved policy is enforced against verified purchase or reward state.
