# IO-030 — Inner Orbit Philosophy

Status: implemented locally; editorial owner review remains open. Keep the checklist unchecked until acceptance.

## Mission expressed

- **Inward:** self-acceptance and inner peace. The page frames acceptance as honest self-regard, not approval of every choice. It treats inner peace as an intention, not a guaranteed mood or outcome.
- **Outward:** empathy and compassion. The copy pairs attention with consent, boundaries, accountability, and repair. Connection does not require sameness.
- **Inner spark:** a metaphor for the visitor’s curiosity, perspective, and possibility. No chart or score measures a person’s worth.
- **Collective constellation:** an image of connection among distinct people. The copy makes no claim that everyone shares one belief or path.

## Product links

The Philosophy page links to implemented experiences rather than hypothetical practices:

- Resonance Engine questions at `/#resonance`.
- Practical activities in Your Journey at `/#journey`.
- Selected themes in Your Blueprint at `/#blueprint`.

The native and static site footers include a direct Philosophy route and the short mission line, “Know yourself with care. Carry care outward.” The line appears once in the site navigation; destination pages do not repeat the full mission.

## Content guidelines

1. Invite reflection. Do not prescribe an interpretation or life decision.
2. Treat astrology, numerology, and spiritual symbols as reflective lenses, not certain predictions, diagnoses, or substitutes for professional care.
3. State what an activity does. Do not promise healing, transformation, or another psychological outcome.
4. Preserve human worth and agency. Progress tracks chosen actions, not spiritual status or personal value.
5. Distinguish traditions, sources, and communities. Do not flatten difference into one universal teaching.
6. Pair care with consent, boundaries, accountability, and repair.
7. Use “inner spark” and “collective constellation” as explicit metaphors, not measurable forces or facts about every person.

These rules apply to future product copy and do not claim that all existing product text has passed a complete editorial audit.

## Grounding

- The [APA Dictionary entry for self-compassion](https://dictionary.apa.org/self-compassion) defines the term as a noncritical stance toward inadequacies and failures.
- Strauss et al., [“What is compassion and how can we measure it?”](https://doi.org/10.1016/j.cpr.2016.05.004), reviews competing definitions and measurement limitations. The page therefore presents compassion as a product value, not a validated outcome.
- Neff, [“Self-Compassion: Theory, Method, Research, and Intervention”](https://doi.org/10.1146/annurev-psych-032420-031047), reviews research and methodological questions. The page avoids promising a clinical or universal effect.

## Verification

- `npm run build` — passed. Build includes `/philosophy`; existing large-chunk and route-classification warnings remain.
- `node --check public/library-integration.js` — passed.
- `git diff --check` and `git diff --cached --check` — passed.
- `GET /philosophy`, `/alchemy`, `/journal`, and `/` on local port `4199` — HTTP 200.
- Browser review confirmed the two mission pillars, metaphors, three activity cards, copy guidelines, and site footer. The static homepage footer linked to `/philosophy` on port `4199`.
- Resonance, Journey, and Blueprint links opened their current working destinations in the local browser.
- Desktop visual review passed. Mobile browser review remains pending; responsive grid and footer rules are present in the page stylesheet.
- The user-facing Philosophy page remains `noindex` until editorial owner review.

## Owner review needed

- Approve or revise the two-pillar mission and metaphors.
- Confirm the short site-wide footer line and activity links.
- Review the content guidelines and confirm they fit the intended product voice.
