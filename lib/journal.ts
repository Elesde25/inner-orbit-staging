export type JournalCategory = 'Learning' | 'Comparisons' | 'Product notes';

export type JournalArticle = {
  slug: string;
  title: string;
  description: string;
  category: JournalCategory;
  draftedAt: string;
  status: 'draft' | 'in-review' | 'published';
  publishedAt?: string;
  modifiedAt?: string;
  lastReviewedAt?: string;
  reviewIntervalDays?: number;
  authors?: { name: string; url?: string }[];
  diagram?: { title: string; description: string; steps: { label: string; detail: string }[] };
  authorDisclosure: string;
  disclosure: string;
  sections: { heading: string; paragraphs: string[] }[];
  links: { label: string; href: string }[];
  sources: { label: string; href: string }[];
};

export const journalArticles: JournalArticle[] = [
  {
    slug: 'read-a-birth-chart-without-a-verdict',
    title: 'Read a Birth Chart Without Treating It as a Verdict',
    description: 'A practical way to explore chart placements as symbolic prompts while keeping calculation, interpretation, and lived experience distinct.',
    category: 'Learning',
    draftedAt: '2026-11-26',
    status: 'draft',
    authorDisclosure: 'Inner Orbit editorial draft · Individual human byline and review pending',
    disclosure: 'This guide describes Inner Orbit’s reflective approach. Astrological interpretations are symbolic prompts, not diagnosis, certainty, or instructions for major decisions.',
    sections: [
      {
        heading: 'Separate the map from its meaning',
        paragraphs: [
          'A natal chart maps the positions calculated for a birth date, time, and place. A reading adds an interpretive tradition to those positions. Keep these layers separate: first record the chart fact, then ask what one symbolic lens suggests.',
          'Choose one placement, such as Venus in a sign. Record the sign and any house or aspect the chart actually displays. If birth time is unknown, leave houses and angles unassigned; see the guide below.'
        ]
      },
      {
        heading: 'Read one placement in four steps',
        paragraphs: [
          'Name the planet or point, its sign, and any reliable house placement. Then read one interpretation as a question: “Where might this theme show up for me?” Avoid combining every placement before you understand the pieces.',
          'Write down one example that fits and one that does not. The counterexample matters. It can show where a general symbol fails to describe your particular life.'
        ]
      },
      {
        heading: 'Let experience remain the test',
        paragraphs: [
          'Keep the placement, interpretation, example, and counterexample together. Revisit the note later and ask whether the idea helped you notice something useful. You do not need to make yourself fit a reading.',
          'Astrology is a symbolic practice, not a clinical assessment or a reliable forecast. Do not use a chart to diagnose yourself, define another person, or decide a major medical, legal, or financial matter.'
        ]
      }
    ],
    diagram: {
      title: 'A reflective chart-reading sequence',
      description: 'A chart fact is followed by a symbolic interpretation, a personal example, and a reflection that remains open to revision.',
      steps: [
        { label: 'Chart fact', detail: 'Record placement and calculation limits.' },
        { label: 'Symbolic lens', detail: 'Read one interpretation as a possibility.' },
        { label: 'Lived example', detail: 'Notice what fits and what does not.' },
        { label: 'Open reflection', detail: 'Keep your judgment and choice.' },
      ],
    },
    links: [
      { label: 'Open the Observatory', href: '/observatory' },
      { label: 'Explore source texts in the Celestial Library', href: '/library' }
    ],
    sources: [
      { label: 'What is a birth chart? — CHANI', href: 'https://www.chani.com/astro-education/what-is-a-birth-chart' },
      { label: 'Introduction to astrology: The chart drawing — Astrodienst', href: 'https://www.astro.com/astrology/in_chart_e.htm' },
    ]
  },
  {
    slug: 'birth-chart-without-birth-time',
    title: 'Birth Chart Without a Birth Time: What You Can Still Read',
    description: 'Learn which chart details depend on birth time, how to handle an uncertain time, and which placements can remain useful without invented houses.',
    category: 'Learning',
    draftedAt: '2026-11-26',
    status: 'draft',
    reviewIntervalDays: 365,
    authorDisclosure: 'Inner Orbit editorial draft · Individual human byline and qualified review pending',
    disclosure: 'This is a general guide to common Western natal-chart practice. House systems and interpretive methods vary. It is not a prediction or professional advice.',
    sections: [
      {
        heading: 'What birth time changes',
        paragraphs: [
          'In a natal chart, the Ascendant and chart angles depend on the time and place used for calculation. The Ascendant also anchors the houses in many common chart systems. When the birth time is missing, those parts should be treated as unknown rather than guessed.',
          'The planets’ sign positions usually change more slowly than the angles. The Moon moves faster, so its sign or degree can be uncertain if it changed signs near your birth date. A chart calculated at noon is a placeholder for viewing date-based placements; it is not your verified birth chart.'
        ]
      },
      {
        heading: 'Start with records, if that is available to you',
        paragraphs: [
          'Check whether your long-form birth record includes a time. A hospital or local vital-records office may explain what records exist and who can request them. Rules vary by place, and not everyone can access family or medical records. You do not need to disclose why you lack a birth time.',
          'A relative’s memory can narrow a time range, but it may not establish an exact minute. Record whether a time is documented, remembered, or estimated so later readers can see the difference.'
        ]
      },
      {
        heading: 'If you have a range, keep the uncertainty visible',
        paragraphs: [
          'If you know an approximate window, compare charts at both ends using the same date and place. If the Ascendant changes within that window, do not pick the sign that feels most familiar. The chart remains uncertain until the time is better supported.',
          'If a placement moves across a sign boundary during the possible birth hours, label it uncertain too. Do not report a precise house, angle, or degree from an estimated time as a confirmed fact.'
        ]
      },
      {
        heading: 'Read what the data can support',
        paragraphs: [
          'You can still explore planet-in-sign placements that remain stable across the possible times. You can read about aspects between planets only when their positions stay within the method’s stated tolerance. Keep the reading focused on those placements and leave time-dependent houses and angles out.',
          'Rectification is a specialized astrological practice that estimates a time from life events. Its result is an interpretation, not a recovered record. Treat any proposed time as a hypothesis and identify it as such.'
        ]
      }
    ],
    diagram: {
      title: 'How birth-time certainty changes a chart reading',
      description: 'Use time-dependent chart features only when the time supports them; keep uncertain signs, houses, and angles unassigned.',
      steps: [
        { label: 'Documented time', detail: 'Calculate Ascendant, angles, and chosen house system.' },
        { label: 'Approximate range', detail: 'Compare both ends; label any changing result uncertain.' },
        { label: 'No time', detail: 'Leave angles and houses unknown; check fast-moving placements.' },
      ],
    },
    links: [
      { label: 'Open the Observatory when you have birth details', href: '/observatory' },
      { label: 'Explore source texts in the Celestial Library', href: '/library' },
    ],
    sources: [
      { label: 'What if I don’t know my birth time? — CHANI', href: 'https://www.chani.com/astro-education/how-can-i-work-with-my-astrology-chart-if-i-dont-know-my-birth-time' },
      { label: 'Birthtime/Hour — Astrodienst FAQ', href: 'https://www.astro.com/faq/fq_de_time_e.htm?lang=h&nho2=2&nhor=7&pa=nmo' },
      { label: 'The house system — Astrodienst introduction', href: 'https://www.astro.com/astrologie/in_house1_f.htm?lang=e&nho2=185' },
    ],
  },
  {
    slug: 'sun-moon-rising-signs-explained',
    title: 'Sun, Moon, and Rising Signs: A Grounded Starting Point',
    description: 'A practical introduction to the astrology “big three,” what each placement refers to, and why a rising sign needs accurate birth data.',
    category: 'Learning',
    draftedAt: '2026-11-26',
    status: 'draft',
    authorDisclosure: 'Inner Orbit editorial draft · Individual human byline and qualified review pending',
    disclosure: 'This guide describes common modern Western astrology conventions. Interpretations differ across astrologers and traditions; these placements do not define a person.',
    sections: [
      {
        heading: 'Sun sign: one part of the chart',
        paragraphs: [
          'In common Western astrology, the Sun’s zodiac sign is the sign many people name when asked for their “sign.” Astrologers give the Sun symbolic meanings such as vitality, identity, or purpose. Those meanings are interpretive conventions, not scientific measurements of personality.',
          'The Sun sign is one placement among many. It does not replace the rest of a natal chart, and people who share a Sun sign do not share an identical chart or life.'
        ]
      },
      {
        heading: 'Moon sign: a faster-moving placement',
        paragraphs: [
          'Astrologers commonly use the Moon as a symbol for emotional habits, needs, or responses. The Moon changes position faster than the Sun, so exact birth date and, near a sign change, time can matter when calculating its sign.',
          'If you are unsure of the time, check whether the Moon’s sign changes over the possible hours. Do not turn a symbolic description into a diagnosis or a fixed account of someone’s inner life.'
        ]
      },
      {
        heading: 'Rising sign: the Ascendant',
        paragraphs: [
          'The rising sign, also called the Ascendant, is the zodiac sign rising at the eastern horizon for the chart’s calculated time and place. Because Earth rotates, the rising sign changes through the day. The exact Ascendant degree and house layout also depend on the birth data and house system.',
          'Use a documented time when possible. If the time is unknown, leave the Ascendant and houses unassigned. Read the full no-birth-time guide for practical limits.'
        ]
      },
      {
        heading: 'Use the three as questions, not a personality test',
        paragraphs: [
          'Start with one placement at a time. Ask what the tradition associates with it, where the description resonates, and where it does not. Add the date, place, time certainty, and chart method so you can distinguish calculation from interpretation.',
          'Then decide whether the symbol helps you reflect. Your own experience and choices remain yours; a three-placement summary cannot capture a whole person.'
        ]
      }
    ],
    diagram: {
      title: 'The “big three” at a glance',
      description: 'Three commonly discussed placements have different chart inputs and conventional symbolic interpretations.',
      steps: [
        { label: 'Sun', detail: 'Sign position; symbolic lens on identity or vitality.' },
        { label: 'Moon', detail: 'Faster sign position; check time near sign changes.' },
        { label: 'Rising', detail: 'Ascendant at time and place; houses depend on chart method.' },
      ],
    },
    links: [
      { label: 'Calculate a chart in the Observatory', href: '/observatory' },
      { label: 'Read how to work with a chart without a birth time', href: '/journal/birth-chart-without-birth-time' },
    ],
    sources: [
      { label: 'What’s the difference between my Sun, Moon, and rising signs? — CHANI', href: 'https://www.chani.com/astro-education/your-guide-to-sun-moon-and-rising-signs' },
      { label: 'The house system — Astrodienst introduction', href: 'https://www.astro.com/astrologie/in_house1_f.htm?lang=e&nho2=185' },
    ],
  },
  {
    slug: 'natal-chart-versus-transits',
    title: 'Natal Chart vs. Transits: Map and Moving Sky',
    description: 'Understand the difference between a birth chart and planetary transits, then follow one current-to-natal contact without treating it as a prediction.',
    category: 'Learning',
    draftedAt: '2026-11-26',
    status: 'draft',
    authorDisclosure: 'Inner Orbit editorial draft · Individual human byline and qualified review pending',
    disclosure: 'Transits are an astrological interpretive technique. They do not establish cause, guarantee events, or replace professional advice.',
    sections: [
      {
        heading: 'Natal placements describe one calculated moment',
        paragraphs: [
          'A natal chart records planetary positions for a chosen birth date, time, and place. The time and location also support the chart’s horizon, angles, and houses. The positions are calculated data; meanings attached to them belong to an interpretive tradition.',
          'If birth details are uncertain, keep those limits beside the chart. An unverified Ascendant or house placement should not become a firm claim.'
        ]
      },
      {
        heading: 'Transits compare a later sky with that chart',
        paragraphs: [
          'In transit work, astrologers compare planetary positions for a selected later date with natal planets or angles. A transit is temporary and depends on the date, time zone, location convention, and the method used to define an aspect or orb.',
          'For example, an astrologer may examine whether a transiting planet forms a square to a natal placement. That is a geometric relationship within the chart method; it does not prove that a particular event will happen.'
        ]
      },
      {
        heading: 'Follow the calculation before the interpretation',
        paragraphs: [
          'Choose one transit and record the selected date, the two positions, the aspect name, and the orb. Then read one interpretation as a prompt. If an aspect tolerance or house system is adjustable, record that choice because it can change what appears.',
          'Compare the reading with your own context. You can note what feels relevant without assuming the planets caused the event or that the same transit means the same thing for everyone.'
        ]
      },
      {
        heading: 'Use the Observatory as a reflective tool',
        paragraphs: [
          'Inner Orbit’s local Observatory includes a date-based transit explorer and reflective prompts. It is a prototype for exploration, not a forecasting service. Check the on-screen date and calculation disclosures before interpreting any result.'
        ]
      }
    ],
    diagram: {
      title: 'What a transit reading compares',
      description: 'A transit method compares current planetary positions with positions in a natal chart, then offers a symbolic interpretation.',
      steps: [
        { label: 'Natal chart', detail: 'Positions calculated for birth details.' },
        { label: 'Selected date', detail: 'Positions calculated for a later sky.' },
        { label: 'Comparison', detail: 'Aspect and orb follow the stated method.' },
        { label: 'Interpretation', detail: 'A symbolic prompt, not a guaranteed event.' },
      ],
    },
    links: [
      { label: 'Explore dates in the Observatory transit tool', href: '/observatory' },
      { label: 'Read a birth chart without treating it as a verdict', href: '/journal/read-a-birth-chart-without-a-verdict' },
    ],
    sources: [
      { label: 'What’s the difference between planets in the sky and planets in my birth chart? — CHANI', href: 'https://www.chani.com/astro-education/whats-the-difference-between-the-planets-in-the-sky-and-the-planets-in-my-birth-chart' },
      { label: 'Transits for beginners — Astrodienst archive', href: 'https://www.astro.com/forarch/pdf/1187628457.pdf' },
    ],
  },
  {
    slug: 'how-to-compare-astrology-apps',
    title: 'How to Compare Astrology Apps: Five Checks to Use',
    description: 'Compare chart methods, privacy, accessibility, sources, and real features before choosing an astrology app. A neutral checklist for making your own decision.',
    category: 'Comparisons',
    draftedAt: '2026-11-26',
    status: 'draft',
    authorDisclosure: 'Inner Orbit editorial draft · Individual human byline and qualified review pending',
    disclosure: 'This guide offers evaluation questions, not a ranking or endorsement. Inner Orbit is a local prototype; listed competitors were reviewed through the official sources linked in the companion feature matrix.',
    sections: [
      {
        heading: '1. Check what the chart actually calculates',
        paragraphs: [
          'Ask which zodiac, house system, ephemeris, and location method the app uses. Check whether it states how it handles daylight saving time and an unknown birth time. A polished wheel cannot tell you whether its inputs or conventions match your needs.',
          'If the app provides transits, look for the selected date, aspect tolerance, and any location or time-zone assumptions. Compare like with like before comparing visual output.'
        ]
      },
      {
        heading: '2. Separate source text from interpretation',
        paragraphs: [
          'Look for clear links to source editions, named translators, authors, and editorial notes. A quotation, a modern summary, and a reflective prompt are different kinds of material. An app should label those layers rather than blur them.',
          'Treat astrology and numerology as interpretive traditions. Check whether the product avoids presenting symbolic readings as diagnosis, certainty, or instructions for major decisions.'
        ]
      },
      {
        heading: '3. Review privacy and control',
        paragraphs: [
          'Birth date, time, and place can be personal information. Read the privacy policy and check what the app stores, whether an account is required, how deletion works, and whether sharing is opt-in. A saved chart should not imply consent to publish it.',
          'Check whether you can export or delete notes and chart details. Try the account controls before entering sensitive information, and avoid shared devices for private reflections.'
        ]
      },
      {
        heading: '4. Test access before paying',
        paragraphs: [
          'Check current pricing on the platform and region you use. Distinguish one-time purchases from subscriptions, trials, and add-ons. Confirm which features are included at each price and whether a free version is usable for your purpose.',
          'Test text size, screen-reader labels, keyboard access, contrast, reduced motion, and small-screen behavior. Use the actual device where you plan to read.'
        ]
      },
      {
        heading: '5. Compare only features you can verify',
        paragraphs: [
          'Make a short list of the work you want the app to do: calculate a chart, explain a placement, track a transit, support reflection, or help you read a source. Mark evidence as available, partial, or unverified. Do not treat a missing feature on a marketing page as proof that the product lacks it.',
          'Inner Orbit’s companion matrix links each status to official product sources. Its own column describes a local prototype and planned work separately from released features. Use it as a starting point, then confirm details in the app and current store listing.'
        ]
      },
      {
        heading: 'Choose by fit, then review the choice',
        paragraphs: [
          'Pick the product that best fits your chart needs, privacy expectations, budget, and reading preferences. You do not need every feature. Recheck price, data handling, and availability before renewing or sharing information because products can change.'
        ]
      }
    ],
    diagram: {
      title: 'A neutral app comparison',
      description: 'Evaluate each product against the same user priorities, then confirm claims against current official sources.',
      steps: [
        { label: 'Choose needs', detail: 'List the chart, reading, and reflection tasks you need.' },
        { label: 'Check evidence', detail: 'Review official feature pages, settings, and store details.' },
        { label: 'Compare limits', detail: 'Check method, price, privacy, accessibility, and scope.' },
        { label: 'Decide by fit', detail: 'Choose for your needs; revisit time-sensitive terms.' },
      ],
    },
    links: [
      { label: 'Open the sourced Inner Orbit feature matrix', href: '/comparison' },
      { label: 'Learn how to read a chart without treating it as a verdict', href: '/journal/read-a-birth-chart-without-a-verdict' },
    ],
    sources: [
      { label: 'Co–Star official FAQ', href: 'https://www.costarastrology.com/faq/' },
      { label: 'CHANI app features', href: 'https://www.chani.com/app' },
      { label: 'TimePassages astrology software', href: 'https://timepassages.astrograph.com/astrology-software' },
      { label: 'Astro.com free charts', href: 'https://www.astro.com/free/free_chart_j.htm?lang=e&nhor=432572' },
      { label: 'Numerology.com', href: 'https://www.numerology.com/' },
    ],
  },
  {
    slug: 'wu-wei-and-stoicism-compare-with-care',
    title: 'Wu-wei and Stoicism: Compare With Care',
    description: 'Both traditions raise questions about effort and response. Their histories and teachings remain distinct.',
    category: 'Comparisons',
    draftedAt: '2026-11-26',
    status: 'draft',
    authorDisclosure: 'Inner Orbit editorial draft · Individual human byline and review pending',
    disclosure: 'This is an original introductory comparison, not specialist scholarship or a claim of shared origin. Read the cited texts and scholarship for fuller context.',
    sections: [
      {
        heading: 'A question about action',
        paragraphs: [
          'The Tao Te Ching uses the idea of wu-wei, a term translated in different ways. “Non-action” can sound like doing nothing, while some scholars explain it through effortless or non-coercive action. These are interpretations, not interchangeable definitions for every text.',
          'Stoic exercises ask different questions. Epictetus distinguishes what depends on our choices from what does not. That practice concerns judgment, agency, and responsibility within Stoic ethics.'
        ]
      },
      {
        heading: 'Where comparison helps',
        paragraphs: [
          'A reader facing a difficult task might ask: am I adding force that makes the situation less clear? A Stoic exercise might ask: which part of this response is mine to choose? These questions can sit beside each other without being collapsed into one teaching.',
          'The Tao Te Ching’s water imagery and Stoic attention to judgment belong to different texts, histories, and philosophical projects. Similar practical questions do not prove that one tradition borrowed from the other or that their ideas mean the same thing.'
        ]
      },
      {
        heading: 'Read before deciding',
        paragraphs: [
          'Try reading one source passage from each tradition before using the comparison. Ask what each text actually says, what the translation adds, and what your present-day example contributes. Keep those layers visible.'
        ]
      }
    ],
    links: [
      { label: 'Read Tao Te Ching passages in the Celestial Library', href: '/library' },
      { label: 'Explore Inner Alchemy as a reflective practice', href: '/alchemy' }
    ],
    sources: [
      { label: 'Tao Te Ching, James Legge edition, Standard Ebooks', href: 'https://standardebooks.org/ebooks/laozi/tao-te-ching/james-legge' },
      { label: 'Daoism, Stanford Encyclopedia of Philosophy', href: 'https://plato.stanford.edu/archives/spr2025/entries/daoism/' },
      { label: 'Effortless Action: Wu-wei as Conceptual Metaphor and Spiritual Ideal in Early China, Oxford Academic', href: 'https://academic.oup.com/book/50130' },
      { label: 'Epictetus, Stanford Encyclopedia of Philosophy', href: 'https://plato.stanford.edu/entries/Epictetus/' },
      { label: 'Epictetus, Short Works, George Long translation, Standard Ebooks', href: 'https://standardebooks.org/ebooks/epictetus/short-works/george-long' }
    ]
  },
  {
    slug: 'how-to-read-source-and-companion-layers',
    title: 'Source, Companion, Reflection: Three Ways to Read',
    description: 'A short guide to finding the source passage, recognizing modern commentary, and keeping your own response separate.',
    category: 'Product notes',
    draftedAt: '2026-11-26',
    status: 'draft',
    authorDisclosure: 'Inner Orbit editorial draft · Individual human byline and review pending',
    disclosure: 'This product note describes the current local prototype. Availability and saved-data behavior may change before public release.',
    sections: [
      {
        heading: 'Read the source passage first',
        paragraphs: [
          'A source passage belongs to its named edition and translator. In the Library, chapter labels and edition notes identify that layer. A link to a historical translation does not make every modern edition or image free to reuse.'
        ]
      },
      {
        heading: 'Treat the companion as commentary',
        paragraphs: [
          'A companion summary is a modern explanation. It can suggest a question or describe one interpretation, but it is not the source text and it cannot stand in for every school, translator, or reader. Check the citation when a historical claim matters.'
        ]
      },
      {
        heading: 'Keep your reflection yours',
        paragraphs: [
          'A reflection records your response rather than the ancient author’s meaning. Inner Orbit’s reading tools provide optional notes and highlights. Check Library settings for the current browser-local and opt-in account-sync controls before using a shared device.'
        ]
      }
    ],
    links: [
      { label: 'Visit the Celestial Library', href: '/library' },
      { label: 'Open The Millennial Tao companion', href: '/library?book=millennial-tao&chapter=mt-1' }
    ],
    sources: [
      { label: 'Current Celestial Library and edition disclosures', href: '/library' }
    ]
  }
];

export const journalCategories: JournalCategory[] = ['Learning', 'Comparisons', 'Product notes'];

export function getJournalArticle(slug: string) {
  return journalArticles.find(article => article.slug === slug);
}

export function isJournalArticleIndexable(article: JournalArticle, now = new Date()) {
  if (article.status !== 'published' || !article.publishedAt || !article.lastReviewedAt || !article.authors?.length) return false;
  const reviewInterval = article.reviewIntervalDays ?? 365;
  const reviewDue = new Date(`${article.lastReviewedAt}T23:59:59.999Z`);
  reviewDue.setUTCDate(reviewDue.getUTCDate() + reviewInterval);
  return reviewDue >= now;
}
