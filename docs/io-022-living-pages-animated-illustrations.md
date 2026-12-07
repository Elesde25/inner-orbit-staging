# IO-022 — Living Pages and Animated Illustrations

Status: implemented and locally verified; owner review remains open. Keep the checklist unchecked until accepted.

## Requirements covered

- Retained interactive Living Pages for water, sacred geometry, Fibonacci growth, breath, and Stoic reflection.
- Connected the Bhagavad Gita battlefield illustration to Chapter 1 of the current Telang edition. Existing Chapter 1 source text remains unchanged.
- Added reusable `PopUpStoryScene` presentation. It raises the illustrated scene from a two-page book stage and offers an accessible description and contextual annotations.
- Added a short generated chime behind a user-activated control. It never plays automatically.
- Preserved reader and system reduced-motion preferences. Opening, dawn glow, and page animation remain under reader control.
- Raised the reader above the fixed site footer so lower navigation and Living Page controls stay accessible.

## Local verification — November 25, 2026

- Production build passed. Existing large-chunk and route-classification notices remain.
- `npm run test:library` passed, including Library routes, content models, passage links, account boundaries, and navigation checks.
- Local browser opened `/library?book=bhagavad-gita&chapter=telang-1`. The Living Page control appeared on the current source chapter.
- Browser review opened the Gita scene and showed the Krishna/Arjuna illustration, accessible alt text, scene-raise control, optional chime, and reader annotations.
- Activating the raise control produced the 3D book-page presentation. The chime control reported playback only after activation.
- Build/restart and route checks used the local Worker on port `4199`. Local D1 data remained intact.
- `git diff --check` and `git diff --cached --check` passed.

## Garden of Wonder integration

The Atrium links to [The Garden of Wonder](/library?room=wonder), a fifth Library room. The original four portals retain their layout with full-height panels and aligned entry links. The Garden includes the Tree of Wisdom, lanterns, reading nooks, and four illustrated storybooks by Jon Granville. The books are available through Library search and direct links. Each has ten illustrated pages, optional read-aloud narration, and a family guide. Chrome verified 42 picture and story actions across 29 interactive pages, plus narration fallback and all 40 recorded tracks. See the [audio source notes](garden-of-wonder-audio-sources.md) for recording credits and distribution limits. The supplied Celestial Healing soundtrack is available through the Garden's Sound controls.

## Owner review needed

- Review the sacred-art depiction, annotations, and chime volume.
- Review reduced-motion behavior, physical mobile layout, and screen-reader operation.
- Confirm the experience reinforces the Chapter 1 passage without changing its text or forcing an interruption.

No production data changed. No push or deployment occurred.


## December 6 reader graphics verification

A Chromium browser at 390 pixels opened the Tao Te Ching with WebGL blocked and advanced using the CSS fallback. The reduced-motion case advanced without a turn animation. A separate software WebGL2 run confirmed that the cover canvas detached and its context was lost when the book opened into the reader. Physical iPad Safari and hardware memory checks remain open.


## December 6 Garden privacy and graphics follow-up

The Library's Garden portal and older Garden links now lead to `/garden-of-wonder`. The dedicated reader accepts only the four illustrated Garden books. Story progress, bookmarks, characters' interactions, and reading preferences live in the open page. The Garden uses first-party recordings, omits account, sharing, notes, and main-site navigation, and blocks connection and form requests with route-specific response headers. The Family Guide remains available inside each story.

Chromium verified story selection, page turning, the Family Guide, and return at 390 and 1,366 pixels. An adult title and notebook query did not open either surface. No account, social, or analytics requests fired, and no browser storage was written. This is local application verification. Review hosted request logs and analytics configuration before release.

With software WebGL2, losing the live cover context through `WEBGL_lose_context` removed the failed canvas, displayed the CSS cover, and let the reader open. The Library entrance now also skips its rise animation when the browser requests reduced motion. Physical iPad Safari and device memory acceptance remain open.

The December 6 GPU suite now reproduces live cover loss with Chromium software WebGL2. It requires the failed canvas to detach, the replacement CSS cover to render, and a readable passage to appear after opening the book. The complete GPU suite passed locally. Its hidden-tab command was unsupported by this Chromium build, so the run does not verify background rendering.

The iPad acceptance session still needs to open a local review build in Safari on a physical device, exercise repeated opens and closes, switch away and back, rotate, and repeat with Reduce Motion enabled. Record the iPad model, iPadOS version, URL, visible behavior, and any Web Inspector context-loss or memory messages. Apple documents [connecting Safari Web Inspector to an iPad](https://developer.apple.com/documentation/safari-developer-tools/inspecting-ios).

The next local pass reproduced a reader crash in WebKitGTK before WebGL fallback could finish. An oversized computed canvas dimension made the decorative starfield attempt an invalid particle array allocation. The starfield now bounds its dimensions to the viewport and limits its backing buffer to eight million pixels. With WebGL blocked, WebKitGTK opened the CSS cover, displayed the text, and advanced a page. This Linux WebKit test leaves physical iPad Safari and device-memory acceptance open.

A subsequent Linux WebKitGTK pass used portrait and landscape window sizes with WebGL blocked. Both opened the CSS cover from the Library catalog, rendered the Tao Te Ching passage, and advanced the reading position. A local device check found no attached iPad. Physical iPad Safari and on-device memory checks remain open.

The next desktop run verified the reader's own animation-free setting in WebKitGTK. With WebGL blocked, the CSS cover opened and the next page appeared without a turn preview. Chromium separately honored the browser's reduced-motion preference. The Linux GTK setting did not provide a verified simulation of the Safari system preference. Physical iPad Safari and memory testing remain open.

## December 6 background-tab regression check

The GPU suite now opens a second foreground browser tab and waits for the first tab to become hidden. This replaces the unsupported visibility emulation command. The live Library cover issued zero WebGL draw calls during the 1.2-second hidden interval and drew again when the tab returned to the foreground. The full Chromium software WebGL suite passed, including context-loss fallback and reopening the reader. Physical iPad Safari and on-device memory testing remain open.

## December 6 Firefox fallback and reduced-motion check

Firefox 161.0.1 used an actual 500-pixel viewport in the desktop headless browser. With WebGL disabled and the browser’s reduced-motion preference enabled, the Wisdom catalog opened the Tao Te Ching’s CSS cover. The reader displayed the first passage and advanced to Reading 2 without rendering the page-turn preview. The browser reported the expected WebGL-disabled warnings. Physical iPad Safari and device-memory testing remain open.

## December 6 live preference and resize check

Chromium reproduced the Library’s animated 2D starfield continuing to draw after the system motion setting switched to Reduce Motion. The starfield now reacts to the media query while mounted. It cancels animation, paints a static scene, redraws after resizing, and resumes animation if the preference is cleared. The GPU regression verifies zero scheduled starfield draws during the quiet interval and a painted canvas after switching the viewport from portrait to landscape. Physical iPad Safari and device-memory checks remain open.

## December 6 live Reduce Motion in the reader

The mounted Living Tome now subscribes to system Reduce Motion changes. With the Tao Te Ching already open in Chromium at 390 pixels, enabling the preference advanced from Page 1 to Page 2 without a turn preview. Clearing the setting restored the animation on the next page turn. The local animation-free and minimal-atmosphere settings still take precedence when either applies. This check covers subsequent page turns in the mounted reader. Physical iPad Safari and device-memory checks remain open.

The reduced-motion mode also preserves swipe navigation without mounting the page-curl preview. A simulated touch swipe in the 390-pixel Chromium viewport advanced from Page 1 to Page 2. Regular pointer navigation continues to use its animated preview when motion is enabled.

## December 6 page-curl context-loss check

The desktop Chromium GPU suite now exercises context loss during a live WebGL page curl. Chromium switched to the CSS turn, removed the failed canvas, and finished advancing the reading position. The focused check reported zero browser exceptions. This covers the page curl separately from the already tested 3D cover fallback. The physical iPad Safari and device-memory checks remain open.

## December 6 high-density page-curl allocation

The page curl now limits its WebGL drawing buffer to four million pixels and caps each side at 4,096 pixels or the device’s reported renderbuffer limit, whichever is lower. It waits for usable book dimensions before allocating the effect. At a desktop viewport of 1,800 × 1,050 with a device pixel ratio of 3, Chromium reproduced a 6,062,080-pixel buffer before the change. The local build used 3,996,996 pixels for a working 3D turn. This verifies the backing-buffer budget in software WebGL. Physical iPad Safari and device-memory acceptance remain open.

The software Chromium check also reported a simulated 2,048-pixel WebGL renderbuffer limit at a viewport of 1,800 × 1,050 and device pixel ratio 3. The working page curl allocated a 2,048 × 727 buffer. This verifies the lower device-limit branch. Physical iPad Safari and device-memory acceptance remain open.
