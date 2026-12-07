# IO-007 — Destination Arrival Thresholds

Status: All eight local arrival previews passed a content and control audit. Owner review and explicit acceptance remain open, so IO-007 stays unchecked.

## Requirements audit

- Each realm has its own destination title and poetic supporting language.
- Each preview explains available functionality in plain language and lists three activities.
- Every preview exposes an Enter link and two ways to return to the Soul Hub.
- Arrival replay is optional. The travel overlay offers Skip and Return controls; reduced-motion settings bypass animated travel.
- Each preview uses destination-specific artwork, geometric instrument, copy, activities, and distance marker through a shared layout.

## Verification

- Local browser audit visited all eight routes: Observatory, Numerology, Blueprint, Celestial Clock, Pathways, Alchemical Laboratory, Starforge, and Constellation Bridge.
- All routes showed unique titles and non-empty poetic and functional copy.
- All routes showed three preview activities, matching Enter targets, Return to Soul Hub, Return to my Soul Seat, and Replay approach controls.
- The Observatory journey and return were verified end-to-end during IO-005 review.
- Source review confirmed Skip and Return controls on the travel overlay. Reduced-motion preferences bypass the animation.
- `git diff --check` passed after documentation updates.

## Remaining review

Review the eight arrival previews and confirm acceptance or list corrections. Keep IO-007 unchecked until owner acceptance is recorded.

## December 6 Business Site verification

Fixed focus on arrival, replay, and return. Leaving a flight through browser
navigation now clears the overlay without replacing the destination. The
public native pages again accept the shared masthead with its pinned attribute,
which restores the Alchemy Enter route.

Chromium verified all eight previews at 1,440 and 390 pixels with keyboard
navigation, three activities per realm, and no horizontal overflow. It
verified all eight Enter controls, animated Skip, Escape and focus recovery,
Replay, navigation away during flight, and the reduced-motion bypass.
First-time visitor comprehension and owner review remain open.
