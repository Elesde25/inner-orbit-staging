# Inner Orbit review baseline

Start with the [Inner Orbit Project HQ](https://app.notion.com/p/41e87759731b81789c7fc4f1d50c8208)
and its [design decisions](https://app.notion.com/p/41e87759731b814e80b3f51361752843).
Notion is the design authority. Read in this order:

1. [Master Product Bible](../verification/library-integration/MasterProductBible.md) and the
   [agent working agreement](https://app.notion.com/p/41e87759731b81d8a2e9e885dc6e7f1b).
2. [Visual references and art direction](https://app.notion.com/p/41e87759731b8112bc8dd8dba3091436),
   [brand guidelines](https://app.notion.com/p/41e87759731b8149b2d5fba303470622), and
   [typography, logo, and brand voice](https://app.notion.com/p/41e87759731b811db846c0c92cbd4bbc).
3. The latest owner annotations and the rendered site. Compare Discover at
   `/#discover` after the threshold, the Celestial Soul Hub at `/#home`, and
   the first visit threshold at `/`. Use the rendered site and the approved
   art direction together when reviewing changes.

- Start with Inner Orbit's Cormorant Garamond and DM Sans, its artwork,
  deep violet surfaces, and restrained gold actions and borders.
- Give each destination an image-led opening and a clear next action. Keep
  tool IDs, implementation language, and diagnostic notes out of the main view.
- Reuse the site's navigation. Use more restrained surfaces behind forms and
  reading areas so the art never compromises contrast.
- Check the page beside the homepage at desktop and phone widths; verify the
  page is readable and the first useful interaction actually works.
- Keep fictional providers, sponsors and share events on local review surfaces.
  Do not treat a sponsor design, guide draft, or local queue as a live listing.

Current review: the Sponsors page shows the two placement tiers; it does not
insert fictional sponsors into the homepage. The sample share cards use editable
captions, example links, and generic art. Their download is local.


The December 4 annotated pass keeps Discover’s approved hero art and navigation,
preserves owner and visitor privacy, and carries violet artwork into Journal and
Sponsor reading surfaces. Threads of Unity preserves distinct traditions and
attribution. The Sponsor preview groups fictional recognition by tier and previews
a donor-selected amount and optional display credit without taking payments.

Review evidence for this pass is in `.local-review/annotated-pass/`. The local
launcher is `http://127.0.0.1:4181/review/`. Chrome checked Discover at 1920,
1440, 768 and 390 CSS pixels. At desktop and phone widths it checked all seven
Journal article routes and their draft noindex metadata, pair selection across
the three added Unity entries, and all three sponsor amounts with anonymous,
opted-in and withdrawn recognition. The site build, Journal content checks and
IO-035 preview checks passed. Phone coverage used Chrome emulation.

## Activity shares, portraits, and guide studio

Use the collectible picker or Commons to review the centered humanoid portraits
and the new Moonmoth, Comet Fox, and Star Tetrahedron art. Both surfaces use the
same six portrait assets. The approved tier treatments still surround them.

Share prompts are part of the activity flow. Cast a new chart, calculate
numerology, turn a page in a book, or finish the Alchemy intake and light the
furnace to see them. Other prompts follow a completed Pathways activity, a changed
Celestial Clock date, saved Starforge choices, a sample celebration in Connections,
and saved reflections in Blueprint, Resonance, the Sanctum, Seven Centers, or
Threads of Unity. Prompts use editable captions, with the public title and catalog
link included for Library books. They appear once per activity per browser or
once per book and never share automatically. Links use the site origin. They
open the combined review checkout during local review and will use the public
origin after deployment.

The Sponsor preview accepts preset and custom amounts. Only donations of $100 or
more can opt into permanent recognition. The guide studio explains the 15%
commission and the rule against off-platform bookings to bypass it. Its photo
picker creates a square, metadata-free JPEG for the private browser draft. Draft
saving checks common external link formats. Production enforcement belongs with any
future listing submission endpoint. Neither preview processes payments or publishes
listings.

Chrome verified all thirteen activity triggers, Library book links, caption
copying, repeat suppression, and mobile dialog fit. It also verified portrait
decoding in the picker and Commons, custom donation and recognition eligibility,
and guide photo save and reload on desktop and at 390 CSS pixels. The Alchemy
intake rendered and advanced after the browser readiness fix. The site and
Observatory builds and focused Library, Alchemy, picker, Commons, and sponsor
checks passed. Screenshots are in `.local-review/activity-pass/`. Native OS
sharing and physical phone browsers still need device testing.

## Owner supplied destination backgrounds

Threads of Unity uses the blue avatar, Celestial Journal and its articles use
lavender, and the Sponsor preview uses teal. Each destination shows the avatar
and portal in its opening, with a separate crop of the same scenery behind the
rest of the page. Narrow viewports load 900 pixel WebP assets and frame the face
above the main copy. Wider viewports use 1774 pixel assets. Source PNGs remain
with the owner.

Chrome verified the opening and scrolled backgrounds at 1440 and 390 CSS pixels,
with no horizontal overflow. A fresh Soul Hub visit did not request these assets.
See `.local-review/backdrops/` for screenshots and build output.

The activity popup's Share button opens a destination picker on desktop and
phone. Facebook opens its composer for public links. Text message and Email
open the device's compose handlers. Instagram and Snapchat copy the invitation
for pasting. More apps opens the native share menu where available. Chrome
verified the chooser, clipboard, generated links, and Escape behavior at 1440
and 390 CSS pixels. A simulated native share handler verified the payload.
Physical device handoffs and posting to social accounts were not part of the
local review. Screenshots are in `.local-review/share-destinations/`.

## Community and commerce roadmap review

The [Future Implementations Roadmap Addendum](https://app.notion.com/p/41e87759731b81a88cd4f5c351313eaa)
tracks the following seven outcomes. The Curated Starforge checkbox is complete
for its stated scope. The broader IO-016 review remains open in the development
checklist.

| Roadmap outcome | Local evidence and remaining work |
| --- | --- |
| Social discovery and sharing | The Constellation Bridge links to account discovery and connection settings. Signed-in members can browse privately. Owners can publish a curated visitor scene independently of their name and avatar, and can revoke the link. Evidence and release approvals are in the IO-032 connections report. |
| Curated Starforge | Soulseed users can select stars, nebulae, planets, ornaments, and constellations, then apply them to Soul Hub. The local storage model accepts catalog choices and ignores unsupported fields and asset URLs. Chrome verified all five categories, persistence, and no upload control at 1440 and 390 CSS pixels. |
| Cosmetic tier ownership | The local previews and entitlement model distinguish the free tier, permanent ownership, active paid Pro, and earned functional access. Actual purchase and subscription lifecycle integration remains open. |
| Free, permanent, and Pro offers | Access & Ownership describes each option and identifies pricing, refunds and cancellation terms as draft. Final terms and purchase, refund and cancellation flows remain open. |
| Competitor Discovery Pass | Access & Ownership describes the proposed 30-day sampler and its limits. Eligibility, purchase verification, repeat-claim prevention, and real expiry remain open. |
| Stardust | A private account ledger and a separate local demo exist. Verified participation and referrals, abuse prevention, and protections for minors remain open. |
| Spirit Guide Marketplace | Guide Studio now labels 20% as the proposed commission pending approval. Provider verification, full booking and reporting, payment routing, disputes, and final fees remain open. |

The local review launcher is at `http://127.0.0.1:4181/review/`. Screenshots and
check output are in `.local-review/community-roadmap/`.


## IO-019 Threads of Unity

The local `/#unity` route retains the blue artwork and shows pair-specific
comparisons for all seven traditions. The small celestial map sits inside the
comparison panel and joins the selected traditions without implying lineage or
degree of similarity. Comparison text and selection names remain available
without the graphic. Chrome verified all 21 pairs at desktop and phone widths.
The [IO-019 report](../docs/io-019-threads-of-unity.md) records the passage
references, reflection checks, and remaining owner review.

The shared feature pages use the Tarot Chamber’s fixed stairway artwork and
soft nebula layer. Blueprint, Numerology, and the destination directory use
this background. The entrance, Soul Hub, and destinations with their own
scenes keep their dedicated artwork. The Soul Hub’s viewing controls, dock,
and directory link wrap below the map as the viewport narrows or zoom changes.

## Global and page navigation

Use the Connections masthead for global destinations. Keep the orbital wordmark,
ivory links, gold active mark, and dark violet background. Page navigation sits
directly below it. At narrow widths Explore retains access to each destination.
Full-screen dialogs and cinematic transitions can take focus temporarily.

The December 5 local comparison included the Library recovery and December 4
bundle, Garden audio preview, six-deck Tarot preview, sibling site checkout,
and the successive Commons packages. The combined checkout contains the
polished Commons frame artwork and the Garden's curated audio. The combined
preview exposes these experiences through contextual links.

Project direction was checked against the [design decisions](https://app.notion.com/p/41e87759731b814e80b3f51361752843)
and [visual references](https://app.notion.com/p/41e87759731b8112bc8dd8dba3091436)
from November 20, and [Project HQ](https://app.notion.com/p/41e87759731b81789c7fc4f1d50c8208)
from December 5. The owner's December 5 header screenshots define the navigation treatment.

Library invitations appear after the third completed forward page turn per
book, including turns across readings. Garden of Wonder books omit the invitation.

## Home, sponsors, and supporters

The root URL and `/#discover` open Home. `/#first-visit` opens the Gateway for avatar
and sound setup. Soul Hub opens separately at `/#home`.

`/sponsors` has larger placements above the compact ones and starts with
empty slots. `/supporters` previews preset and custom USD donations. Donations
of $10 or more qualify for the premium avatar frame. At $100 or more, supporters
may choose a name for the Wall of Supporters. The preview wall shows a sample
entry for the current visitor. Live checkout, frame grants, and public supporter
entries require a payment provider and verified donation records.

## Published release 39

Published to the [existing Inner Orbit site](https://inner-orbit-journey.turfymerit.chatgpt.site)
on December 5, 2026. The active build came from a clean release checkout based
on the hosted source branch. Build, Library, Journal, and sponsor checks passed.
Live mobile-width Chrome verified Home, First Visit, Soul Hub, Tarot navigation
and drawing, Garden reading, the third-turn share invitation in other Library
books, sponsor slots, and the donation preview. Live asset checks covered the
zodiac card back, stairway stylesheet, Connections frames, and Garden soundtrack.
The Commons, collectible avatar picker, and milestone share cards are local
review routes. The donation flow previews amounts and supporter recognition.

## Review fixes

Sound controls sit within the footer, and Inner Ledger is available through
Explore. On phones, Soul Hub uses a scrollable list in normal page flow.
The Observatory, Soul Journal, and Alchemy open as top-level destinations.
The chart form starts blank for new visitors. A shared chart link omits the
name field and includes the birth inputs in its URL fragment. Opening a
shared link does not replace the recipient's saved birth data.

Home and the Observatory include social preview metadata. The landing page
uses WOFF2 fonts and loads its hero image without a separate preload.

Published as version 41. Live Chrome verified mobile and desktop controls,
the ten mobile Hub destinations, the Library reader/footer boundary, a blank
Observatory form, chart creation and cross-session links, and the branded 404.
Home font payload fell from 686,844 to 171,588 bytes in a clean desktop
Chrome load. Home and Observatory social tags and the Observatory sitemap
entry were verified on the published origin.

## December 5 Discover destination cards

The owner’s screenshot calls for Alchemy and Celestial Library to match the
seven preceding Discover cards. All nine now use the same card template,
with the destination artwork above the heading and the Explore action below
the description. The cards retain their existing destinations.

- Review at `http://127.0.0.1:4181/#discover`. Chrome verified the shared card
  layout at 1440, 820, and 390 CSS pixels with reduced motion enabled. Tarot,
  Alchemy, and Library align in the final desktop row. A pointer click opened
  Alchemy, and Tab followed by Enter opened Library with visible keyboard focus.
- Screenshots are in `.local-review/discover-cards/`. Phone width was emulated.
- Design sources reviewed were [Design decisions & product direction](https://app.notion.com/p/41e87759731b814e80b3f51361752843)
  (2026-11-20), [Visual References & Art Direction](https://app.notion.com/p/41e87759731b8112bc8dd8dba3091436)
  (2026-11-20), and the [Celestial Library integration specification](https://app.notion.com/p/41e87759731b819cb754ee12cb6a09ac)
  (2026-11-23).

## Library edition and page turns

Books with full source editions display their source chapters in the contents,
search, and reader. Established links to the replaced sections resolve to the
corresponding source chapter. Existing reader notes are preserved.

During a page turn, the original sheet moves above the destination page or
spread. The destination becomes the current page after the turn finishes.
Canceling the gesture returns to the starting spread without updating progress.

## Published release 43

The shared Discover destination card layout is live. The hosted JavaScript
and stylesheet match the published source. Home, Library, and Alchemy
returned HTTP 200. The build passed. Hosted source commit
`36eca5a7317abe8adf31d2057fb2cbb14f795ae8`.

Publish completed site changes to the existing live site by default. Keep a
change in preview when the owner explicitly requests preview-only work.
