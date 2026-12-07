# IO-033 — Commerce and Entitlements

Updated November 25, 2026. Status: in progress; milestone remains unchecked.

## Checkpoint: server-side entitlement ledger

Added `commerce_entitlements` as account-owned D1 records with typed sources (`purchase`, `reward`, `sponsor`), active/revoked state, grant and expiry times, and a unique source-reference index for idempotency. Database constraints reject unknown sources, invalid revocation state, and expiry before grant time. Account deletion removes these records in the same D1 batch as other account data.

`GET /api/orbit/entitlements` returns free `soulseed` access to guests. Signed-in users receive only their own currently valid grants. The response omits provider references and account identifiers. Astral Bloom is recognized only for a permanent purchase grant. Starlight Aura Pro is recognized only for a purchase grant with an unexpired subscription period. Sponsor grants can authorize functional `module:*` access. Rewards can grant modules or cosmetics. Revoked, future-dated, expired, unsupported, and invalid tier grants do not resolve.

No public grant, purchase, cancellation, reward, or sponsor-write endpoint exists. No payment provider or product-benefit catalog is configured. This checkpoint therefore does not prove an actual purchase, implement billing, or gate existing features. Never seed live entitlements from browser state.

Added an internal server-side grant writer for verified callers. It validates supported keys, source-specific tier rules, future expiry, and bounded source references. The unique ledger key makes repeated events idempotent; replaying the same reference for another account fails. The writer is not exposed as an API and does not verify provider signatures or determine reward eligibility. Only call it after a trusted integration validates its source event and applies an approved product/reward map.

Added the matching internal revocation helper. It updates only the active grant matching the verified account, key, source, and source reference; repeated revocation is safe, and cross-account targets fail. The helper makes no cancellation-timing decision. Provider integrations must calculate the approved effective end date before revoking a subscription grant.

Added an account-owned Stardust transaction ledger. Internal earn events use unique source references; replay cannot duplicate or change an award or transfer it to another account. Redemptions insert a debit only when the current server-side balance covers it, so concurrent requests cannot overspend. Account deletion removes Stardust rows atomically. The internal helpers have no public route and do not define how Stardust is earned or which reward it buys.

`GET /api/orbit/stardust` returns only the signed-in account's computed balance and up to 50 recent earn/redemption records with `Cache-Control: no-store`; guests receive zero and no activity. The response omits account IDs and source references. There is no client write route. The existing local demo counter remains separate from this server-owned balance until reward policy is approved.

The Access & Ownership page now shows the account balance and recent activity separately from local demo Stardust. It fetches the private ledger on page render, validates each entry, uses text-only DOM output, and displays an unavailable state if the account API fails. Source references never reach the page. The script cache version was bumped so the updated page loads in returning browsers.

The same page now reads `GET /api/orbit/entitlements` and displays the effective account tier plus current grant type, source, and expiry. It validates the response, renders with `textContent`, and shows a clear unavailable state. It makes no feature-access decisions and repeats that product benefits remain under review. Guest behavior is explicitly labeled Soulseed/free; the preview tier controls remain separate from account grants.

Added a server-side `hasActiveEntitlement` primitive for future feature gates. It validates the requested key, resolves only current valid ledger rows, and requires an exact grant match. A Pro tier does not implicitly grant module access. This does not wire feature gates or define product benefits; both remain pending owner-approved mapping.

Provider research is recorded in `docs/APPROVALS_NEEDED.md`: Stripe has lower listed domestic-card processing fees, while Lemon Squeezy and Paddle offer Merchant-of-Record tax handling at higher listed per-checkout fees. No provider is selected; compare business location, product eligibility, customer regions, cancellation/refund policies, and total fees first.

## Verification

- `npm run db:generate` created entitlement migration `0014_chunky_strong_guy.sql` and Stardust migration `0015_hesitant_enchantress.sql`.
- The Library API suite upgrades a populated SQLite database from migrations 0000–0014 through 0015 and confirms existing accounts and purchase entitlements survive while the Stardust ledger is added.
- `npm run test:library` passed. The API test uses isolated in-memory SQLite and covers guest fallback, permanent Astral Bloom, current and expired Pro, sponsor module access, reward cosmetics, account isolation, invalid grants, redacted provider references, client-write rejection, and rollback-safe account deletion.
- The same API test now verifies authenticated entitlement responses use `Cache-Control: no-store`, preventing shared or browser caches from retaining private access state.
- Grant-writer tests cover creation, duplicate delivery, cross-account replay, invalid reward tier grants, missing Pro expiry, and already-expired grants.
- Eight simultaneous duplicate reward grants create one entitlement row; cross-account replay races preserve one owner; eight simultaneous revocations revoke once; eight duplicate Stardust earns credit one award.
- `hasActiveEntitlement` passes only matching active grants; tests confirm unknown keys, future grants, expired grants, and invalid check times fail closed. A Pro tier alone does not unlock a module key. `npm run test:library` and `npm run build` pass with existing chunk-size and route-classification notices.
- Revocation tests cover the first revoke, repeated revocation, cross-account isolation, and removal from the resolved entitlement response.
- Stardust tests cover positive credits, duplicate delivery, cross-account/amount conflicts, idempotent redemption, competing debits, insufficient balances, absence of a client-write route, and rollback-safe account deletion.
- Database constraint tests reject unknown event types, negative earnings, zero redemptions, oversized references, and rows for missing accounts.
- Balance/activity API coverage confirms guest zero, account isolation, bounded recent history, redacted references, private no-store responses, and no write endpoint.
- `node --check public/universe.js` passed. The Access & Ownership account balance is visually separate from the demo counter; no purchase or reward behavior is implied.
- `npm run test:library` covers guest fallback, signed-in tier resolution, grant isolation, expiry, revocation, and private no-store responses. A fresh Wrangler preview using isolated `/tmp/inner-orbit-io033-preview` state served `/library`, `/alchemy`, `/api/orbit/entitlements`, `/api/orbit/stardust`, and `universe.js?v=37` with HTTP 200. Guest APIs returned `{"tier":"soulseed","grants":[]}` and `{"balance":0,"activity":[]}`. A DOM-renderer simulation verified guest and synthetic Pro-grant text, expiry formatting, and rejection of an HTML-like invalid grant. Visual panel verification remains pending because no browser surface was available; the preview was stopped after checks.
- Resumed the account-view check on November 25: local previews on ports 4198 and 4199 are running again. `/library`, `/alchemy`, `/api/orbit/entitlements`, and `/api/orbit/stardust` return HTTP 200; the Library assets and static entry page also return HTTP 200. `npm run test:library`, `node --check public/universe.js`, `git diff --check`, and `git diff --cached --check` pass. CUA reports no browser or app surfaces, so visual layout verification remains pending.
- Visual account-view verification on November 25: headless Chromium reviewed the Access & Ownership page at 1440×1100 and 390×844. The two panels sit side by side on desktop and stack on mobile; `document.documentElement.scrollWidth` was 390 at a 390-pixel viewport, with no horizontal overflow. Browser interception tested both synthetic Starlight Aura Pro with one module grant and a 125-Stardust balance, and the free Soulseed response with zero balance and no grants. No real account or database data was used. Screenshots: [`desktop.png`](../verification/io-033-account-view-2026-11-25/desktop.png), [`mobile.png`](../verification/io-033-account-view-2026-11-25/mobile.png), and [`guest-mobile.png`](../verification/io-033-account-view-2026-11-25/guest-mobile.png).
- `npm run build` passed. Existing large-chunk and route-classification notices remain.
- Local only. Migration has not been applied to production. No payment account or transaction was used.

## Next checkpoint

Drafted a reviewable benefit map in [`io-033-benefit-map-proposal.md`](io-033-benefit-map-proposal.md). The proposal keeps core access free, makes paid tiers non-transitive, and uses exact grants for optional modules, cosmetics, rewards, and sponsor access. Approval is still required for products, benefits, billing, rewards, sponsors, provider, and retention. Next: incorporate owner decisions, then gate only the approved exact keys. Keep payment and reward writes disabled until trusted event verification and policy are ready.

## December 6 paid-through boundary check

The Library API suite now covers an account that holds both permanent Astral Bloom and expiring Starlight Aura Pro, alongside an independently awarded cosmetic and a separate functional grant. The resolver returns Pro during the last paid millisecond and falls back to Astral Bloom at the paid-through timestamp. The permanent purchase, earned cosmetic, and functional grant already active before expiry all persist. The full local Library suite passed using synthetic accounts.

This verifies how the application reads stored grants. Checkout, verified provider events, monthly cancellation, and the approved product and cosmetic map remain open.

## December 6 browser check for earned access

With four synthetic completed activities in an isolated browser profile, the Access & Ownership page redeemed 100 demo Stardust for local Laboratory access. The local unlock survived reload. The cosmetic selection stayed on Soulseed, and the guest account APIs continued to return zero grants and zero Stardust. This verifies the prototype’s functional and cosmetic boundary. Checkout, provider verification, subscription cancellation, and the approved product map remain open.

## December 6 paid-through display

Access & Ownership now shows the paid-through date, time, and local time zone for a recorded Pro grant. One-time purchases show permanent ownership, and independently earned modules show their source. Chromium verified all three rows with a synthetic response and America/Denver time, including a Pro expiry that fell on different calendar dates in UTC and local time. The change displays account records and does not grant or change access. Live checkout, cancellation, provider verification, and approved benefit mapping remain open.

## December 6 existing grant labels

Access & Ownership can display valid account grant keys with repeated or trailing hyphens. The panel ignores empty separators when formatting the label and preserves the stored key. A synthetic browser response verified that an earned Alchemy Practice module displays alongside permanent Astral Bloom and active Starlight Aura Pro. This change applies to display labels.

## December 6 earned-source boundary

The local Library API suite now verifies that a reward source cannot create Starlight Aura Pro even when the proposed grant has a valid future expiry. Permanent Astral Bloom purchase checks and independent functional-access checks run in the same suite. The cases use a synthetic account. Provider verification and the approved benefit map remain outstanding.
