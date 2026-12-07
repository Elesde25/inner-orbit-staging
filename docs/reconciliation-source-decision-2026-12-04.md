# Source Reconciliation Decision — 2026-12-04

Status: **owner decision required**; technical evidence collected.

## Question

Which commit is the authoritative source for "implemented" in the Inner Orbit
reconciliation?

## Evidence

| Source | HEAD / identity | Library surface | Notes |
|---|---|---|---|
| Tracked repo root | `48868f2` on `combined-review` | 14 books, 262 readings | `git status` has 57 dirty paths; branch is the only local branch with the combined review launcher |
| Live preview copy | no `.git`; path `.local-review/garden-of-wonder.6Tf9E7HC` | 18 books, Wonder components, extra audio assets | Serves `http://127.0.0.1:4196`; contains `WonderAudio.ts`, `WonderInteractiveScene.tsx`, and four children's-book preview images absent from the tracked root |
| Notion claim | `16b6097` on `arena/5fdcda13-inner-orbit-integrated-source` | — | `git cat-file -t 16b6097` fails; `git branch -a` has no arena branch; no file under `/home/elesde/Documents/ChatGPT/Astro-site` mentions the hash |

Additional drift:

- `package.json` has no `test:observatory` or `test:readiness` script, although
  the Notion handoff references both.
- The preview's `views` map adds `threshold`, `starforge`, `directory`,
  `access`, `observatory`, `soul-journal`, and `realm-*` routes that the tracked
  root's `public/app.js` does not define; the preview also rewrites `#expert`
  to an Observatory iframe.
- The tracked root's sitemap, profile, and lint/tsc fixes are not yet in the
  preview copy; the fixes were mirrored selectively for verification.

## Conclusion

`16b6097` is **not available** in any local clone or export inspected. The
latest runnable source is the gitignored preview copy, but it is not tracked and
cannot be cited as a commit. The tracked root is the only source that can be
reviewed, built, and committed.

## Recommendation

1. Treat `combined-review` at `48868f2` as the reviewable baseline until the
   owner supplies the arena branch or authorizes importing the preview copy.
2. If the preview copy is intended to be authoritative, export it into a branch,
   commit it, and re-run `docs/io-037-baseline-2026-12-04.md` against that commit.
3. Mark every IO-036 Notion claim that depends on unavailable methods
   (astrocartography, fixed stars, Black Moon Lilith, solar arc, Chiron,
   asteroids, minor aspects) as unverified until the source is available.
4. Do not merge or cherry-pick an unavailable commit; do not fabricate evidence.

## Owner decision

- [ ] Approve `48868f2` as the authoritative review baseline.
- [ ] Or provide/authorize the missing arena source.

Recorded by: reconciliation agent, 2026-12-04.
