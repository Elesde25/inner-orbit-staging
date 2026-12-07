# IO-032 — Moderation and Blocking

Status: Moderation, blocking, consent-based connections, opt-in discovery, relationship chart exchange, local synastry/composite comparison, and optional shared celebrations are implemented locally. IO-032 remains in progress pending independent astrology-method review and owner acceptance.

## Implemented

- Signed-in users can report published profiles using four fixed reasons. Reports contain no free-text allegation, and each account can send at most five reports per day.
- Users can block and unblock profiles. Either direction hides both profiles from each other. Users manage their block list in public profile settings.
- `/moderation` exposes a report and appeal queue only to account IDs configured in `IO_MODERATOR_ACCOUNT_IDS`. The queue omits reporter identity.
- Moderators can dismiss a report or unpublish a profile. The account owner can submit one appeal per removal.
- Moderators can restore or uphold an appeal. Restoration republishes only fields the owner still selected. Owners cannot republish a profile while removal remains active.
- Migration `0006_wet_tiger_shark.sql` adds review fields, appeals and blocks. Migration `0007_powerful_elektra.sql` enforces one appeal per removal.

## Verification

- `npm run test:library` passed, including authorization, report limits, symmetric block visibility, unblock recovery, removal, republish denial and appeal restoration.
- `npm run build` passed and listed `/moderation`.
- `git diff --check` passed.
- No real users, production data, production migrations, push or deployment used.

## Owner decision and next checkpoint

Set `IO_MODERATOR_ACCOUNT_IDS` to the account IDs of designated moderators before enabling review in any shared environment. See [`APPROVALS_NEEDED.md`](APPROVALS_NEEDED.md).

Connection requests, accept/decline/revoke, block handling, discovery, chart exchange, comparison, and shared celebrations are implemented locally. See [`io-032-connections.md`](io-032-connections.md). Next: independent astrology-method review and owner acceptance. Moderator IDs still need owner selection before moderator access can be enabled.
