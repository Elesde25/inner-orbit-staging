# Garden of Wonder audio sources

The sections below record the standalone preview and its asset provenance. The integrated Library uses the same assets. Celestial Healing is the optional soundtrack inside the Garden and its readers. The Business review uses the same full-length, web-encoded owner-supplied recording for its general background track.

The preview copy has a distinct, stronger kite breeze and plays a short chime when picture sounds are enabled in the reader toolbar. The picture mute control still suppresses interaction sounds. Story narration and the site's general sound panel were outside this change.

Chrome ran the actual reader controls against an OfflineAudioContext to measure generated audio. The kite breeze, confirmation chime, and page-two splash produced a signal. The muted kite produced none. This check does not measure speaker output.

The original ZIP and integrated Inner Orbit checkout were not edited.

## Liam's page-two audio

Page two has a Play Raindrops button and a distinct 1.2-second cue. The cue was synthesized locally and encoded as an MP3. Both the picture hotspot and the button play it through a standard audio element. Chrome verified real media playback and that the picture mute stops playback immediately. The sitewide sound preference is separate from the reader controls.

Read to Me keeps an available English browser voice. The 40 included illustrated pages now have local narration tracks and sentence timings for browsers that lack a usable voice or report a playback error. Chrome verified page-two playback with no browser voices, stopping playback, and Auto-Read on the next page while the sitewide panel was set to Silence. Physical speaker playback was not measured by the browser check.

The fallback audio was rendered locally with Piper using the US English LJSpeech voice. The source narration stayed local. See the [voice model card and dataset terms](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD). Only rendered narration and its timings are served by the preview; the synthesis runtime and model stay in the preview tools directory.

## Garden effects and paper turns

The Garden now plays local MP3s for all picture effects and lantern chimes.
Both picture controls and the right-page activity prompt play directly from the
reader's gesture. Preview mode plays no clip when it opens a room, book, or deep
link. The reader's sound toggle stops the current effect and mutes paper turns.

Paper audio plays once when the reader accepts a turn, including committed
drags. Canceled drags and page bounds do not trigger it. The player randomly
selects one of three paper recordings and excludes the last one from its next
selection. The recordings are CC0 and were trimmed, faded, or level-matched for
the reader:

- [Paper Page Flip by OnlyOz](https://freesound.org/people/OnlyOz/sounds/828802/)
- [Turning a page in a book by pierreluclandry](https://freesound.org/people/pierreluclandry/sounds/840192/)
- [Page Turn, Big Book by supaluci](https://freesound.org/people/supaluci/sounds/726518/)

The user supplied Myinstants and SoundJay as reference sites. The three listed
recordings are the preview assets. The other Garden effects were synthesized
locally and bundled as MP3s. The browser requests them from the local preview.

Chrome verified the room lantern, kite, right-page prompt, raindrops, roof
rain, big splash, mute and unmute. It also exercised next, back, keyboard,
page-picker and committed-drag turns, confirmed the initial deep link was
silent, and verified all 20 clips were served. The site build passed.

## Recorded puddle splashes

The larger cue is a single outdoor puddle stomp from
[ChristopherJngs, Splashing Stomps Impacts Shallow Water](https://freesound.org/people/ChristopherJngs/sounds/861370/).
The smaller cue uses
[RomanKolachnik, Footsteps_07.wav](https://freesound.org/people/RomanKolachnik/sounds/672203/).
Both recordings are CC0. The preview uses trimmed, level-matched excerpts
without added reverb or synthesized notes. The Myinstants clips were sound
references. The effects generator skips both recorded replacements.

Liam's **Porch Roof Rain** cue on page nine now uses five seconds of actual rain
falling on a roof, from [MrFossy's CC0 field recording](https://freesound.org/people/MrFossy/sounds/521839/).
The page-two raindrop taps remain separate. The effects generator skips the roof
recording and will not replace it.

## Wind, sensory cues and Liam's window

The alternating wind control plays a soft tree breeze and a distinctly stronger
gust. The pond now plays a small water drop, and Kavi's apple uses a recorded
bite. The preview uses the supplied leaves and both supplied breathing tracks.
Kavi's Steady Breath uses the lower voice. Slow Pine Breath and Calm Pool
Breath use the other track. The supplied files are local preview assets.
Distribution rights for those files were not verified.

Liam's Joyful Goggles reveal colored glints pinned to the window artwork. The
reader shows static glints with reduced motion and plays an original short
ascending chime through the existing sound control. Myinstants links served
as creative references.

Additional CC0 sources:

- [Soft Wind in the Trees by Borgory](https://freesound.org/people/Borgory/sounds/751473/)
- [High Winds Through Bare Trees by lakewoodsound](https://freesound.org/people/lakewoodsound/sounds/719095/)
- [Drop - Water by mattfinarelli](https://freesound.org/people/mattfinarelli/sounds/533146/)
- [Bite (Apple) by wadaltmon](https://freesound.org/people/wadaltmon/sounds/275015/)

## Celestial Healing and illustrated covers

The local preview uses the supplied 70-minute track for the site Sound menu,
including the home page and Library. The full stereo preview copy uses 48 kbps
MP3 encoding and is 25,352,013 bytes, below Wrangler's 25 MiB static-asset limit.
Existing opt-in, pause, volume, and Silence controls remain available. The
standard local launcher returns the full asset (HTTP 200) for a range request.
Chrome confirmed playback with that response. The source MP3 is separate from
the preview and retains its original encoding.

The four illustrated Garden books retain their cover artwork, border hardware,
and 3D rotation. The front and back center relief, center jewel light, and
duplicate front title plate are omitted for illustrated covers. The CSS
fallback also uses the original illustrated title. Other books use their
original ornament settings. Existing illustrated shelf thumbnails already
show the original art without a center jewel.

The Library's Sound button now sits on the right so the Account control cannot
cover it. Chrome verified the complete track, pause and resume, Silence, the
homepage player, and all four illustrated models. The preview retains its
local-only scope.

## Four-book cue audit

Read-through order and active cue coverage:

- **Liam's Joyful Goggles** uses breeze and wind, porch taps, a tea pour,
  recorded puddle impacts, roof rain and a delicate window drop.
- **Right Here, Right Now** uses outdoor wind, the supplied breath and leaf
  recordings, a bumblebee flyby, water drops, an apple bite, forest birds and
  the ascending firefly sparkle.
- **Bram and the Platinum Rule** uses Barnaby's recorded hoot and individual
  greeting sounds. Space, listening, waving, a cloth hug, whisker or nose
  contact, and high-fives each map to suitable audio. His final forest scene
  uses birdsong.
- **The Water and the Willow** uses a small recorded splash, willow wind,
  three cuts of a real brook for floating leaves, flowing water and the calm
  pool's stream option, a single water drop, and the supplied breathing cue.

Myinstants search and reference examples included [Buzzing Bee](https://www.myinstants.com/en/instant/buzzing-bee-85182/),
[Owl_hooting](https://www.myinstants.com/en/instant/owl-hooting-5442/),
[hand clap](https://www.myinstants.com/en/instant/hand-clap-81712/), and
[Sparkle Ascending](https://www.myinstants.com/en/instant/sparkle-ascending-fop-2026-51300/).
The prototype uses verified CC0 recordings for those natural and foley cues.
The original ascending chime made for this preview follows the sparkle
reference and is assigned to the fireflies. The window uses a separate tone
made from the recorded water drop.

New CC0 recordings:

- [Bumblebee flyby by kvgarlic](https://freesound.org/people/kvgarlic/sounds/859690/)
- [Owl Hoot by Breviceps](https://freesound.org/people/Breviceps/sounds/465697/)
- [Small Brook Flowing Around Rocks by pepasystem](https://freesound.org/people/pepasystem/sounds/819768/)
- [Pouring hot tea by thomas_tamica](https://freesound.org/people/thomas_tamica/sounds/476276/)
- [Clothes Rustling Movement by Joao_Janz](https://freesound.org/people/Joao_Janz/sounds/493505/)
- [Soft Hand Impacts by JelloApocalypse](https://freesound.org/people/JelloApocalypse/sounds/802602/)
- [Morning Birds in a Quiet Urban Garden by WhisperingEarth](https://freesound.org/people/WhisperingEarth/sounds/798842/)

Chrome exercised 42 distinct reader actions across all 29 interactive pages,
plus one phone-width spot check in each book. It verified that each action
started the expected local clip and that direct entry was silent. The build
passed. Tests exercise browser playback rather than the user's speakers.
