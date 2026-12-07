# IO-025 — Original Inner Orbit Publishing

Status: workflow and per-title contributor register drafted; rights, authorship, language, subject, and release acceptance remain open.

## Requirements baseline

IO-025 calls for a repeatable publishing workflow, rights-cleared classical editions, possible original-language translations, qualified language and subject review, original illustrations and commentary, copyright and authorship records, educational publications, immersive editions, and future subscription or purchase integration.

## Publishing workflow

Each title passes these gates before public release:

1. **Define the edition.** Record its intended audience, format, scope, tradition, source-language text, source edition, and whether the product is a translation, adaptation, anthology, educational summary, or original commentary.
2. **Build a source ledger.** Record each source, quotation, translation, image, and other third-party contribution with author or translator, edition, date, location, rights basis, territory, attribution, permission evidence, and reviewer.
3. **Draft with traceable authorship.** Keep dated manuscript versions and a contribution log naming human authors, editors, translators, reviewers, and illustrators. Record AI systems and material assistance, human decisions, revisions, and the portions retained. Do not claim that an AI prompt alone establishes human authorship.
4. **Review language and meaning.** A qualified reviewer checks source-language accuracy for translations and adaptations. A qualified subject reviewer checks religious context, historical claims, terminology, cultural framing, and distinctions between evidence and interpretation. Record corrections and unresolved disagreements.
5. **Clear rights.** Review the underlying work, each edition or translation, quoted material, images, fonts, audio, and contributor agreements separately. Confirm intended release territories and media. Store permission or license records. Route unclear claims to qualified counsel; do not infer global clearance from a U.S. status.
6. **Review original expression.** Separate source text from Inner Orbit summary and commentary. Verify citations and paraphrases. Check illustrations and immersive scenes against source, artist, and asset records.
7. **Approve the product.** Review accessibility, device behavior, attribution, privacy, corrections, price, refund terms, and distribution format. Keep paid access disabled until owner-approved terms and entitlement checks exist.
8. **Release and maintain.** Archive the approved manuscript, source ledger, reviews, permissions, release files, and version. Provide a corrections path and preserve the prior edition record when content changes.

## Initial catalog register

Seven current Library titles identify themselves as original Inner Orbit works or commentary. Product metadata is an attribution claim, not proof of authorship or ownership. Each record below remains provisional until its human contribution, source ledger, and relevant contributor rights are reviewed.

| Book ID | Current title | Current attribution | Record status |
| --- | --- | --- | --- |
| `millennial-tao` | The Millennial Tao | Inner Orbit · Original Companion | Verify individual human authors, dated drafts, source references, and reviewer. |
| `consciousness-primer` | The Luminous Mind — A Field Guide to Consciousness | Inner Orbit · Original Work | Verify individual human authors, claim-level citations, dated drafts, and reviewer. |
| `sacred-plants-history` | Sacred Plants & Human History — An Educational Survey | Inner Orbit · Original Work | Verify individual human authors, evidence, safety review, dated drafts, and reviewer. |
| `sacred-geometry-primer` | Forms of Eternity — A Sacred Geometry Primer | Inner Orbit · Original Work | Verify individual human authors, mathematical and historical sources, dated drafts, and reviewer. |
| `archetypes-myth` | Archetypes & the Mythic Library Within | Inner Orbit · Original Work | Verify individual human authors, attributed theories, critical sources, dated drafts, and reviewer. |
| `gnostic-wisdom` | Gnostic Wisdom & Early Mystical Traditions | Inner Orbit · Original Commentary | Verify individual human authors, manuscript and scholarship references, dated drafts, and reviewer. |
| `geometry-companion` | The Geometry of Wonder | Inner Orbit · Original Work | Verify individual human authors, mathematical and historical sources, dated drafts, and reviewer. |

No original-language translation has been accepted into this register. Current classical text editions remain separately tracked in IO-023; this workflow does not clear any source, translation, artwork, or territory.

## Editorial and legal sources

- The U.S. Copyright Office says translations and original editorial revisions or annotations may be derivative works. Registration of a derivative work covers only newly added material. See [Circular 14: Copyright in Derivative Works and Compilations](https://www.copyright.gov/circs/circ14.pdf) and [17 U.S.C. § 101](https://www.copyright.gov/title17/92chap1.html).
- The Copyright Office’s current AI report says protection depends on human-authored expression or creative selection, arrangement, or modification; prompting alone is insufficient under its analysis. Treat the human contribution record as evidence to review, not as a guarantee. See [Copyright and Artificial Intelligence, Part 2: Copyrightability](https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf).
- The Office describes work-for-hire as a limited legal category and advises parties to identify authors accurately. Do not label commissioned work “work made for hire” without a valid written agreement and qualified review. See [Circular 30: Works Made for Hire](https://www.copyright.gov/circs/circ30.pdf).
- General copyright and authorship guidance appears in [Circular 1: Copyright Basics](https://www.copyright.gov/circs/circ01.pdf).

These sources support a U.S.-focused review workflow. They do not determine rights for any specific title or territory.

## Verification and next steps

- Reviewed the IO-025 checklist in the master tracker PDF.
- Inspected the current Library catalog and recorded all seven titles labeled as original or original commentary.
- Created a CSV register with fields for bylines, contributors, rights holders, dated drafts, sources, AI assistance, qualified reviews, territories, permissions, and release approval. All seven titles remain unverified; no contributor identity was inferred.
- Audited the current source notes for all seven titles and documented claim-level citation gaps in [the source register](io-025-source-register.md). This is a repository-content audit, not independent citation verification or rights clearance.
- Independently checked the Gnostic companion’s ten manuscript identifiers against Brill, Berlin Papyrus Database, NASSCAL, the British Library, and scholarly studies. Corrected the source metadata’s Berlin Codex / British Library conflation and recorded a conflicting Brill inventory note for scholarly resolution. A first-pass claim ledger now maps all ten summaries to scholarly sources, records source limits, and corrects two overbroad phrasings. See the [Gnostic witness audit](io-025-gnostic-witness-audit.md) and [claim ledger](io-025-gnostic-claim-ledger.md). This does not replace qualified review or grant translation/image rights.
- Added section-level links for the ten Gnostic commentary chapters. Readers can open sources from both the printed chapter view and the interpretation guide; the original text remains commentary, not translation. Links improve traceability but do not clear reuse rights or substitute for qualified review.
- `npm run test:library` and `npm run build` passed during the preceding IO-024 completion check; this document does not alter executable code.
- Next: assign a qualified Gnostic-studies reviewer to resolve the Brill codex-note inconsistency and review the claim ledger; obtain human-contributor and rights evidence from the owner.
- Owner decisions remain listed in [APPROVALS_NEEDED.md](APPROVALS_NEEDED.md). No title is cleared for external or paid publication by this workflow draft.
