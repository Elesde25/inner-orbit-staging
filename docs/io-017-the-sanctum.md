# IO-017 — The Sanctum

Status: locally implemented; owner review remains open. Keep checklist unchecked until acceptance.

## Requirements covered

- Added The Sanctum as a major destination in Explore, the homepage offerings, and the persistent footer.
- Added three distinct learning wings: South Asian traditions; West Asian traditions; and traditions and philosophies that do not fit an East/West split.
- Introduced Hindu, Buddhist, Jain, Jewish, Christian, and Muslim traditions with concise descriptions that state internal diversity and avoid treating related traditions as interchangeable.
- Included Indigenous traditions with explicit community-specific framing; noted Chinese Confucian, Daoist, and Buddhist histories as distinct and sometimes intersecting.
- Built separate sanctuary visual environments for each wing, responsive layout, keyboard-operable tabs, visible focus, and reduced-motion handling.
- Added optional source-observation questions about perspective, place/time, and scope. Prompts fill the reflection field, survive wing changes, and persist in this browser only after save. No prescribed ritual or spiritual claim.
- Added direct Celestial Library (`/library`) and Alchemical Laboratory (`/alchemy`) links.

## Source grounding and limits

Descriptions draw on educational materials from the Smithsonian National Museum of Asian Art, the Smithsonian National Museum of the American Indian, and the Metropolitan Museum of Art:

- [Smithsonian: Encountering Religion in Asian Art](https://asia.si.edu/education/educator-resources/encountering-religion-in-asian-art/)
- [Smithsonian: South Asian and Himalayan collections](https://asia.si.edu/explore-art-culture/collections/collections-areas/southasian-himalayan/)
- [Smithsonian NMAI: Essential Understandings](https://americanindian.si.edu/nk360/pdf/NMAI-Essential-Understandings-Guide.pdf)
- [Smithsonian: Beliefs and Values in Ancient China](https://asia.si.edu/education/educator-resources/teaching-china-with-the-smithsonian/lesson-plans/beliefs-and-values-in-ancient-china-buddhism-daoism-and-confucianism/)
- [The Met: Frequently Asked Questions about Islam and Art of the Islamic World](https://www.metmuseum.org/learn/educators/curriculum-resources/art-of-the-islamic-world/introduction/frequently-asked-questions)

This prototype is an introductory map, not comprehensive religious scholarship or community endorsement. No community representatives reviewed the wording. Sacred, restricted, and community-held practices are not simulated. The optional activity supports personal questions only.

## Verification

- `node --check public/app.js` — passed.
- `npm run build` — passed.
- Browser checks — passed. Verified all three tabs and their content, left/right arrow-key switching, source-observation prompt behavior, unsaved draft preservation across wing changes, save feedback, reflection persistence after reload, and direct `/library` and `/alchemy` links. Explore menu and site footer expose The Sanctum.
- `git diff --check` — passed.

## Owner review needed

- Review the three-wing structure, descriptions, visual direction, source selection, and limits on experiential content.
- Identify any tradition or community that needs its own section, contributor, or omission before broader release.
- Accept or request changes. Keep IO-017 unchecked until then.

## December 6 linked study verification

The Sanctum now links directly to Seven Centers, Threads of Unity, and the historical mandala chapter of *The Geometry of Wonder*. Chromium verified all three wings, keyboard wing selection, all seven center readings, and all 21 distinct Threads comparisons at 390 and 1,440 pixels. Following the Sanctum's geometry link opens the Library chapter with separate Met records for the Nepalese Chakrasamvara and Japanese Monju works. The roadmap's scoped learning experience is complete locally. The individual IO owner and tradition-grounded editorial reviews remain open.
