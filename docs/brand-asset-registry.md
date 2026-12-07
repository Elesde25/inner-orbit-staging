# Brand Asset Registry (R-26)

Date: 2026-12-04
Status: inventory complete; **owner/design approval open**. Nothing here has been
regenerated or replaced. "Missing" means not found in this checkout; it does not
prove the asset no longer exists elsewhere.

## 1. Timeless mark (header)

The header mark is an inline SVG in `public/index.html`, inside
`<a class="brand">`:

- `viewBox="0 0 60 60"`, stroke-only, `stroke="var(--gold)"`.
- Elements: circle r=19; ellipse rx=28 ry=9 rotated −27°; cross paths
  `M30 19v22` and `M19 30h22`; centre dot r=3.
- Wordmark text: `INNER ORBIT`, letter-spacing `.29em`, with
  `A UNIVERSE WITHIN` as the 8px sub-line.
- No separate SVG/PNG master file exists for this mark.

## 2. Favicon

- File: `public/assets/favicon.svg` (64×64, rounded rect `#160e27`, gold
  `#e9c68b` orbit circle + ellipse + centre dot).
- Referenced by `app/layout.tsx` and the static pages.
- No `.ico`, PNG set, or Apple touch icon was found.

## 3. Fonts and licenses

| Family | Files | License file | Status |
|---|---|---|---|
| Cormorant Garamond | `cormorant-normal-400.ttf`, `cormorant-italic-400.ttf` | `public/assets/font-licenses/cormorantgaramond-OFL.txt` | SIL OFL 1.1 — present |
| DM Sans | `dm-sans-normal-400.ttf`, `dm-sans-normal-600.ttf` | `public/assets/font-licenses/dmsans-OFL.txt` | SIL OFL 1.1 — present |
| Orbit Symbols | `orbit-symbols.ttf` | `public/assets/font-licenses/dejavu-copyright.txt` | DejaVu-derived; DejaVu license — present |
| Fallbacks | Georgia, Arial, Helvetica, sans-serif | system | declared in `public/styles.css` |

`app/globals.css` also carries the Tailwind/shadcn default sans stack for native
routes (`Arial, Helvetica, sans-serif`). The static galaxy pages use
`--serif`/`--sans` from `public/styles.css`.

## 4. Palette tokens

Confirmed from live `public/styles.css` (static galaxy pages):

| Token | Value | Use |
|---|---|---|
| `--bg` | `#110b20` | page background |
| `--panel` | `#21152f` | panels |
| `--text` | `#f4edf2` | body text |
| `--muted` | `#b6aabd` | secondary text |
| `--gold` | `#ecc78d` | primary accent, focus ring |
| `--lavender` | `#bba2dc` | secondary accent |
| `--line` | `#c3a0cc26` | hairline borders (8-digit hex, ~15% alpha) |

Favicon uses a slightly different gold (`#e9c68b`) and background (`#160e27`).
The native Next routes use the shadcn neutral tokens in `app/globals.css`, not
the galaxy palette. This split is real in the live build, not a documentation
guess.

## 5. Imagery

Generated/curated WebP destinations, realms, forms, and Library art are present
under `public/assets/`. Provenance and rights are tracked separately in
`docs/io-023-library-catalog-and-rights.md`; images are out of scope for this
registry.

## 6. Missing or unconfirmed

- Original logo **master** (vector source, spacing/safe-area, monochrome and
  light variants) — not found.
- Visual-reference image binaries referenced by the Notion page — not found.
- Approved brand palette sign-off — the live CSS values are recorded above, but
  the Notion "suggested hex values" were never confirmed against them.
- Apple touch icon / PNG favicon set — not found.

## 7. Owner approval

- [ ] Header mark approved as-is.
- [ ] Favicon approved as-is (including the `#e9c68b` / `#160e27` variation).
- [ ] Palette tokens approved as recorded, or corrections supplied.
- [ ] Font licenses accepted; fallbacks approved.
- [ ] Logo master / reference images: supplied, or explicitly accepted as missing.

Do not regenerate a replacement and call it approved.

Recorded by: reconciliation agent, 2026-12-04.
