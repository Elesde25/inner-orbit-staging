# IO-019 — Threads of Unity

Status: all ten feature requirements are implemented and verified locally.
Owner editorial acceptance is open. Review at `http://127.0.0.1:4181/#unity`.

## Local acceptance

| Checklist requirement | Evidence |
| --- | --- |
| Interactive comparisons | Two labeled native selectors support any 2 of 7 traditions, yielding 21 distinct comparisons. The selected-pair announcement updates without moving focus. |
| Brahman, ātman, māyā and Vedānta schools | Defines all three concepts and distinguishes Advaita, Viśiṣṭādvaita, and Dvaita. Links the Upaniṣad passage and Gītā commentaries. |
| Lurianic Kabbalah | Locates tzimtzum, the breaking of vessels, divine sparks and tikkun in the Lurianic account of creation and repair, with a passage from Vital. |
| Rastafari I-and-I | Places I-and-I in its Jamaican context and attributes an explanation to practitioners Smith and Tafari. Psalm 68:31 supplies biblical context. |
| Neoplatonism | Describes Plotinus’s One, Intellect, Forms, Soul and contemplative return, with references to the Enneads. |
| Similarity and historical influence | The Vedānta–Rastafari pairing attributes a specific historical-contact thesis to Dominique Stewart. The selection line signifies comparison only. |
| Theological disagreements | Each pair has its own explanatory text. The Vedānta card also outlines disagreement within the tradition. |
| Specific passages | Each card links a named passage, a parallel translation, or scholarly context as appropriate. The Rastafari card leads with a first-person interview. |
| Celestial geometry | Seven stars lie on an orbit and a chord updates to connect the two selected traditions. Selected names and comparison text communicate the same relationship without the drawing. |
| Optional reader reflections | The existing browser-local storage key is preserved. Changing selections keeps the draft. Save persists a note across reload. Saving an empty field clears it. |

## Sources

- IIT Kanpur Heritage [Chāndogya Upaniṣad 6.8.7](https://heritage.iitk.ac.in/CHU/6.8.7), [Bhagavad Gītā 7.14](https://heritage.iitk.ac.in/SBG/7.14), and [Bhagavad Gītā 18.54](https://heritage.iitk.ac.in/SBG/18.54). For school distinctions, see [God and Other Ultimates](https://plato.stanford.edu/archives/sum2025/entries/god-ultimates/).
- Ḥayyim Vital’s [Etz Ḥayyim, Sha’ar HaKlalim 2](https://www.sefaria.org/Sefer_Etz_Chaim,_Shaar_HaKlalim.2?no_applink=1), with an [annotated Gate 9 reading](https://www.chabad.org/kabbalah/article_cdo/aid/380568/jewish/Shattered-Vessels.htm).
- Priest Douglas Smith and I. Jabulani Tafari’s [first-person interview](https://jamaicans.com/an-interview-with-i-i/) and Dominique Stewart’s [research on early Indo-Jamaican encounters](https://irstudies.org/index.php/jirs/article/download/547/579/).
- Plotinus’s [Enneads V.1, §§6–7](https://classics.mit.edu/Plotinus/enneads.5.fifth.html), [Saṃyutta Nikāya 22.59](https://suttacentral.net/sn22.59/en/sujato), [Zhuangzi, Inner Chapter 2](https://ctext.org/zhuangzi/adjustment-of-controversies/ens), and Spinoza’s [Ethics I, Proposition 15](https://spinozaatlas.com/en/text/ethics.I.P15) and [Proposition 29](https://spinozaatlas.com/en/text/ethics.I.P29).

## Verification and approval

Chrome exercised all 21 pairs at 1440 and 390 CSS pixels. It verified unique
comparison and geometry updates, disabled duplicate picks, keyboard focus,
source anchors, the historical-case condition, the footer entry, and reflection
draft, save, reload, and clear behavior. Screenshots are in
`.local-review/unity/`. Site build, JavaScript syntax, and diff checks passed.

Physical phones and assistive technology were outside the test. Editorial
acceptance, including tradition-grounded review and the wording of the
historical-contact case, remains on the [approval list](APPROVALS_NEEDED.md#io-019--threads-of-unity).
