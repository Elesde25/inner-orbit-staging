# IO-018 — Seven Centers / Chakra Experience

Status: implemented locally; owner review remains open. Keep checklist unchecked until acceptance.

## Requirements covered

- Added Seven Centers as a destination in Explore, the homepage, and the persistent footer.
- Reused the existing Soul Hub seat avatar and current cosmetic selection. No avatar replacement or new identity setting was added.
- Made seven labeled markers interactive with keyboard arrow navigation, clear selected state, and an associated reading panel.
- Explained that chakra/cakra maps occur in particular Hindu Tantric and Buddhist Vajrayāna sources, with variation across texts and lineages. Distinguished this from a popular modern seven-color map.
- Added optional reflective questions, browser-local saved notes, and a gentle quiet pause. The pause does not change breathing or teach a lineage-specific practice.
- Explicitly disclaimed diagnosis, anatomy, health claims, and judgments about centers being open, blocked, or balanced.
- Matched the site’s existing visual system, added visible focus and reduced-motion handling, and checked mobile horizontal overflow.
- Linked to The Sanctum, Celestial Library, and Alchemical Laboratory.

## Historical framing sources

- [Peer-reviewed article: How compatible are Western psychology and yoga psychology?](https://doi.org/10.3389/fpsyg.2025.1554014) discusses the popular contemporary seven-chakra presentation and notes it is one model among others.
- [SOAS University of London: Roots of Yoga](https://soas.ac.uk/sites/default/files/2022-03/Roots_of_Yoga.pdf) is a scholarly sourcebook of translated texts from multiple yoga traditions.

This is a short introduction, not religious instruction, medical advice, or community review. The seven labels and reflective themes are one familiar modern map; historical and contemporary traditions differ.

## Verification

- `node --check public/app.js` — passed.
- `npm run build` — passed.
- `git diff --check` — passed.
- Browser review — passed. All seven labeled markers select matching readings; arrow-key selection works; prompts fill the reflection field; saves survive reload; direct links render correctly.
- Mobile review at 390 × 844 — no document or body horizontal overflow after clipping decorative avatar glow.
- Focused review confirms the existing avatar and cosmetic source are used and no diagnosis or energetic-blockage assertions appear.

## Owner review needed

- Review the modern seven-center framing, Sanskrit transliterations, reflection prompts, avatar markers, and quiet-pause wording.
- Confirm whether the chosen contemporary color/meaning map fits Inner Orbit’s goals. It is labeled as one modern interpretation and does not claim universality.
- Keep IO-018 unchecked until acceptance.
