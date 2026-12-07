# Account Security Pre-Review (R-31)

Date: 2026-12-04
Status: **internal pre-review, not an independent security audit.** Findings are
for the owner and the future reviewer; no production configuration was
inspected.

## Scope checked

Repository source only: `app/api/orbit/[...path]/route.ts`, `app/api/journey`,
`app/api/library`, cookie helpers, `.gitignore`, and the account tests.

## Controls present

| Control | Finding |
|---|---|
| Secrets in repo | No tracked `.env`, `.dev.vars`, key, certificate or credential file. `.gitignore` covers `.env*`, `.dev.vars*`, `.wrangler/`. No `sk_live`, `AKIA`, `ghp_`, or private-key patterns in source. |
| Password storage | PBKDF2-SHA-256, 100,000 iterations, per-account random salt, 256-bit derived output. |
| Session cookie | `HttpOnly`, `SameSite=Strict`, `Secure` when the request URL is HTTPS, `Path=/`, 30-day max-age. |
| Session storage | Only a SHA-256 digest of the token is stored; expiry cleanup runs on login. |
| CSRF | Mutating requests require same-origin; cross-origin `POST` returns 403. |
| Rate limiting | Login/register 20 per 15 min per IP+window; reports 5/day; connection requests 10/day; discovery search 30/hour; celebration sharing 20/day per connection. Returns 429. |
| Account deletion | Password re-entry + literal `DELETE` confirmation; rejected password deletes nothing; deletion is batched. |
| Authorization | Entitlements, journal, connections and moderation handcrafted checks reject non-owners; moderation requires `IO_MODERATOR_ACCOUNT_IDS`. |
| Migration safety | `tests/library-api.mjs` rehearses the 15 → latest migration and preserves accounts/entitlements. |

## Findings

1. **Registration reveals an existing account (medium, pre-existing).**
   Registering an email that exists returns
   `400 Unable to create this account. Try signing in with your existing details.`
   while a new email returns `200`. Login itself is generic
   (`Email or password is incorrect.`), and the endpoint is rate-limited to 20
   attempts per 15 minutes per IP. A non-enumerating design needs an email
   verification flow (send the same response either way). This is exactly the
   R-31 decision: require verification or explicitly waive it.
2. **No password recovery.** There is no reset flow, so a locked-out user has no
   self-service path. Owner-gated in R-31.
3. **No email verification.** Addresses are not proven, which also blocks the
   enumeration fix above.
4. **Production bindings unverified.** D1, secrets, cookie `Secure` behaviour and
   log retention depend on the deployed host; this checkout cannot prove them.
   R-33 owns deployment.
5. **Rate limiting depends on `cf-connecting-ip`.** Behind a different proxy the
   key falls back to `local`, which would serialize all clients into one bucket.
   Confirm the production header before launch.
6. **No independent review yet.** Critical/high findings must be closed or
   accepted in writing before shared production use.

## Recommended owner decisions

- [ ] Require email verification before launch (closes finding 1).
- [ ] Add password recovery with single-use, expiring tokens.
- [ ] Or explicitly waive both for the first release and accept the enumeration
      and lockout risks.
- [ ] Commission the independent security review; send this pre-review and the
      R-15 plan.

## Not claimed

This document does not establish that the deployed site is secure, that secrets
are configured correctly, or that no vulnerability exists. It records what the
source shows today.

Recorded by: reconciliation agent, 2026-12-04.
