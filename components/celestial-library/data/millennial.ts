import type { Book } from './types';

export const millennialTao: Book = {
  id: 'millennial-tao',
  title: 'The Millennial Tao',
  author: 'Inner Orbit · Original Companion',
  roomId: 'becoming',
  tradition: 'Inner Orbit Original · Companion to the Tao Te Ching',
  subjects: ['Daoism', 'Modern Life', 'Practice'],
  themes: ['wu-wei', 'simplicity', 'language', 'adaptability', 'humility'],
  status: 'complete',
  featured: true,
  pagesEstimate: 'Introductory edition · 3 chapters',
  cover: { material: 'silk', base: '#0b1e3a,#274a7a', accent: '#ffe9a8', motif: 'millennial', gem: '#7fe0ff' },
  description:
    'An original Inner Orbit companion that brings selected Tao Te Ching themes into conversation with contemporary life — notifications, deadlines, group chats, and all. It is not a translation or a substitute for the source. Each chapter names its source passages, offers a clearly labeled modern interpretation, and includes guided reflection and an optional interactive illustration. Introductory edition: three chapters.',
  edition: {
    edition: 'Inner Orbit Introductory Edition v0.1 — three chapters',
    source: 'Original Inner Orbit writing; source chapters from James Legge’s 1891 Tao Te Ching edition. Scholarly context: Stanford Encyclopedia of Philosophy and Edward Slingerland on wu-wei. Chapter-level links identify these sources.',
    rights: 'Original Inner Orbit commentary. Byline, rights, and release terms require owner review.',
    contentType: 'original',
    completeness: 'Complete introductory edition (3/3 chapters). Structured for later chapter-by-chapter expansion.',
  },
  related: [
    { bookId: 'tao-te-ching', reason: 'The source spring — read each Millennial chapter beside its Tao Te Ching root.' },
    { bookId: 'enchiridion', reason: 'Compare another tradition’s practice of loosening one’s grip; the teachings have different roots and aims.' },
    { bookId: 'consciousness-primer', reason: 'What the un-named mind looks like to modern science.' },
  ],
  chapters: [
    {
      id: 'mt-1',
      title: 'The Map Is Not the Morning',
      subtitle: 'After Tao Te Ching, Chapter 1 · On language and fixed definitions',
      sourceLabel: 'The Millennial Tao · Chapter 1 · Original commentary',
      attribution: 'Original Inner Orbit commentary on Tao Te Ching Ch. 1, with the linked James Legge edition as a source reference.',
      verses: [
        {
          heading: 'Philosophical Foundation',
          lines: [
            { id: '78816ac7-2015-4e17-bc03-21b9e12fc0fc', text: 'The opening of the Tao Te Ching warns that a way which can be fully named is not the constant Way. One modern reading hears a question about language: a name can guide attention, but it cannot contain everything it points toward.' },
            { id: '8be36486-31cf-4590-9e7d-f3c28a30aa4f', text: 'The chapter moves between the nameless and the named. This companion reads them as two ways of attending to reality, while recognizing that translators and scholars interpret the passage differently.' },
          ],
        },
        {
          heading: 'The Contemporary Current',
          lines: [
            { id: '18014203-1c1a-4454-ac3a-871dd244263e', text: 'Modern profiles, recommendation systems, and social roles can sort people into useful categories. Trouble starts when a category stands in for a whole person: “high-intent buyer,” “burnt out,” “founder,” “healer.” These labels can describe one part of a life without containing all of it.' },
            { id: 'c6a93a50-dea0-4fe9-b0d7-9e0854325db8', text: 'A contemporary analogy follows: a profile is not a whole person, a diagnosis does not define a person’s future, and a plan is a revisable sketch rather than life itself. These examples apply the chapter to modern experience; they do not claim the ancient text anticipated digital platforms or clinical practice.' },
            { id: 'e2f6e25d-979c-4623-b65f-c23359c8ae1f', text: 'The received Tao Te Ching is organized into eighty-one chapters, though its formation and authorship remain debated. This companion’s practical suggestion is modest: use names for guidance, then stay open to what they leave out.' },
          ],
        },
        {
          heading: 'A Small Practice of Un-Naming',
          lines: [
            { id: '5ce64c3c-86ea-4240-90a9-45413102ddfd', text: 'Optional practice: choose one everyday label you use about yourself. For a week, treat it as one description rather than a complete fact. Note one exception if useful. Skip labels that support your identity, safety, care, or access needs.' },
            { id: 'f2f4dafb-92ce-4316-a98e-7c8b75f127a8', text: 'Legge renders the final line as “the gate of all mystery.” This companion reads it as an invitation to curiosity, while leaving room for other translations and interpretations.' },
          ],
        },
      ],
      essence:
        'Words are maps; life is the territory. Labels can help us navigate, but no single label describes a whole person or a whole situation. Hold everyday definitions lightly enough to revise them when experience changes.',
      deeper: [
        'The chapter’s wordplay around dao and naming has several translation and interpretation histories. This companion offers one contemporary reading; it does not claim that modern linguistics proves the ancient text’s meaning.',
        'A present-day comparison is cognitive defusion in Acceptance and Commitment Therapy: noticing a thought as a thought can create room to respond. This is a comparison, not evidence of shared origin or clinical advice.',
        'Un-naming is not vagueness or an excuse to dodge accountability. Medical and legal terms can support care and protection; this reflection never asks readers to ignore qualified advice or needed labels.',
      ],
      perspectives: [
        { label: 'One Daoist reading', text: 'This companion reads the chapter’s contrast between naming and the nameless as a reminder that words can guide without exhausting what they describe.' },
        { label: 'Stoic comparison', text: 'Some Stoic exercises also ask readers to examine judgments. This is a modern comparison, not evidence of shared origin or identical teaching.' },
        { label: 'Skeptical', text: 'A fair objection: labels can support medical care, legal protection, and identity. Do not discard one only because it is incomplete; this chapter’s image is a prompt to notice its limits.' },
      ],
      bringToLife: [
        { title: 'The bio audit', text: 'Read your own social-media bio. Notice what it claims you are. Ask: what true thing about me would never fit here? That remainder is the nameless peeking through.' },
        { title: 'A first impression', text: 'When a first impression feels complete, ask what information you may still lack. Stay attentive to safety and boundaries; openness does not require excusing harm.' },
        { title: 'Career labels', text: '“I’m a designer, so I can’t write strategy” — the map forbidding the territory. The un-named professional experiments first and updates the title later.' },
      ],
      reflection: {
        questions: [
          'What three labels do you introduce yourself with most? Which one is most overdue for revision?',
          'Where has a label about someone else become a self-fulfilling prophecy — you stopped seeing anything but the noun?',
          'What would you attempt this month if your fixed self-definition were suspended?',
        ],
        exercise: 'The Un-Name Journal: each evening, write one sentence beginning “Today I was more than ___” and one beginning “Today ___ surprised me by ___.” Seven days. Notice the loosening.',
        journeyHook: 'Designed to become a “Beginner’s Mind” practice path in Your Journey — label audits and curiosity streaks.',
      },
      livingPage: 'breath-mandala',
      citations: [
        { title: 'James Legge, Tao Te Ching, Chapter 1', url: 'https://standardebooks.org/ebooks/laozi/tao-te-ching/james-legge/text/tao-te-ching#chapter-1' },
        { title: 'Stanford Encyclopedia of Philosophy: Daoism', url: 'https://plato.stanford.edu/archives/spr2024/entries/daoism/' },
      ],
      connections: [
        { bookId: 'tao-te-ching', chapterId: 'legge-1', reason: 'Read the linked source passage in Legge’s English edition.' },
        { bookId: 'varieties-experience', reason: 'James on the “ineffable” quality of mystical states — the nameless, studied.' },
      ],
    },
    {
      id: 'mt-2',
      title: 'Flow, Don’t Force',
      subtitle: 'After Tao Te Ching, Chapter 8 · On wu wei in a hustle world',
      sourceLabel: 'The Millennial Tao · Chapter 2 · Original commentary',
      attribution: 'Original Inner Orbit commentary on Tao Te Ching Ch. 8, with the linked James Legge edition as a source reference.',
      verses: [
        {
          heading: 'Philosophical Foundation',
          lines: [
            { id: '49eb45be-19f3-4d00-a7f1-6069f38fad04', text: 'Legge translates Chapter 8: “The highest excellence is like (that of) water.” The passage praises water for benefiting things and occupying a low place without contention. This companion reads the image alongside wu-wei, a concept with varied scholarly interpretations.' },
            { id: '4f41e115-4172-4622-97f1-54951195fee3', text: 'Chapter 8 applies its water image to residence, mind, friendship, governance, skill, and timing. The companion’s practical reading emphasizes responsive action without unnecessary force; this is an interpretation, not a single agreed definition of wu-wei.' },
          ],
        },
        {
          heading: 'The Contemporary Current',
          lines: [
            { id: '7d98b338-a2e2-4e20-a623-5590981f3ace', text: 'Some work cultures reward speed and constant effort. That approach can help in a short emergency, but it may also leave little room to notice fatigue, changing conditions, or a better route.' },
            { id: '59b8c9aa-7860-4039-b7df-856b49e2087c', text: 'Try a small experiment: clarify the email’s purpose before sending it; ask a question during a tense conversation; or divide a large project into steps. Responsive action still takes effort. The image asks where effort can meet the situation instead of fighting it.' },
            { id: 'f7ab09be-8d53-4e1d-89b0-5b437219befa', text: 'Athletes and musicians use terms such as “the zone” and “groove”; psychologists study flow. These offer modern comparisons, not translations of wu-wei or proof that the traditions describe one experience.' },
          ],
        },
        {
          heading: 'Forcing vs. Flowing: A Field Guide',
          lines: [
            { id: '836b1271-abd8-41f3-9012-e7ae1e97fc00', text: 'You might notice strain when effort feels rigid, obstacles feel personal, or fatigue grows. These signs vary and are not a diagnosis.' },
            { id: 'b5f8c341-3de0-451a-8fb1-02ea8a69c97e', text: 'Some people describe responsive work as focused and flexible. It can still include difficulty, rest, collaboration, and deliberate practice; ease is not a measure of worth.' },
            { id: 'aa5fdf2a-208b-4a49-b427-87f37a6ca0af', text: 'The practice is embarrassingly simple to state and endlessly subtle to live: several times a day, ask “Am I water right now, or am I stone arguing with stone?” Then make one small adjustment toward water — soften the grip, change the timing, take the low place, or rest so the silt settles.' },
          ],
        },
      ],
      essence:
        'Study water’s responsiveness. This companion reads wu-wei in Chapter 8 as acting with attention to timing and conditions, rather than adding force by habit. It does not mean passivity or that every situation has an easy answer.',
      deeper: [
        'English renderings of wu-wei vary. “Non-action” can sound like passivity; Slingerland uses “effortless action” and “unselfconscious spontaneity” as scholarly interpretations. They do not settle the concept for every text or tradition.',
        'Modern flow research uses a different framework. A comparison can prompt a question about attention and effort, but flow and wu-wei are not interchangeable concepts.',
        'The “low place” deserves care: it is strategic humility, not self-erasure. Water takes the low place and thereby gathers all streams. The chapter promises influence through non-contention — not disappearance.',
      ],
      perspectives: [
        { label: 'One Daoist reading', text: 'This companion reads the water image as responsive action. Other translations and interpretations of wu-wei differ.' },
        { label: 'Stoic comparison', text: 'Some Stoic exercises distinguish chosen action from outcomes beyond one’s control. This comparison does not make Stoicism and Daoism interchangeable.' },
        { label: 'Caution', text: '“Going with the flow” can become an excuse for avoidance or injustice. The image does not require yielding when action or a boundary is needed.' },
      ],
      bringToLife: [
        { title: 'The deadline crunch', text: 'Forcing: fourteen frantic hours, snapping at collaborators, shipping something brittle. Water: ruthless prioritization, one honest conversation about scope, protected sleep — often shipping better work in fewer hours.' },
        { title: 'Traffic', text: 'You cannot force the highway. The water-driver picks the lane that moves, breathes, listens to something good — arriving minutes later and hours calmer.' },
        { title: 'Creative work', text: 'Stuck on the blank page? Forcing produces clenched drafts. Walk, shower, sleep — the silt settles, the water clears, and the sentence you needed surfaces like a fish.' },
      ],
      reflection: {
        questions: [
          'Where are you currently “stone arguing with stone”? Describe the forcing in one paragraph.',
          'What would the water-version of your next move be — softer timing, lower place, different channel?',
          'When did flow last find you? What conditions preceded it — and can you garden those conditions?',
        ],
        exercise: 'The Water Audit: three times tomorrow, pause and rate forcing-vs-flowing 1–10. For each forcing-moment, make one micro-adjustment (breathe, re-time, ask, yield). Log what changed.',
        journeyHook: 'A natural “Flow Experiments” track for Your Journey — daily forcing/flow check-ins.',
      },
      livingPage: 'tao-water',
      citations: [
        { title: 'James Legge, Tao Te Ching, Chapter 8', url: 'https://standardebooks.org/ebooks/laozi/tao-te-ching/james-legge/text/tao-te-ching#chapter-8' },
        { title: 'Edward Slingerland: Effortless Action or wu-wei', url: 'https://www.edwardslingerland.com/research/effortless-action-or-wu-wei' },
        { title: 'Stanford Encyclopedia of Philosophy: Daoism', url: 'https://plato.stanford.edu/archives/spr2024/entries/daoism/' },
      ],
      connections: [
        { bookId: 'tao-te-ching', chapterId: 'legge-8', reason: 'The source chapter on water-excellence, in Legge’s 1891 English.' },
        { bookId: 'enchiridion', chapterId: 'long-manual-2', reason: 'Compare a Stoic exercise on judgment and events; it comes from a distinct tradition.' },
      ],
    },
    {
      id: 'mt-3',
      title: 'Enough Is a Place',
      subtitle: 'After Tao Te Ching, Chapters 11 & 25 · On simplicity, desire, and contentment',
      sourceLabel: 'The Millennial Tao · Chapter 3 · Original commentary',
      attribution: 'Original Inner Orbit commentary on Tao Te Ching Chs. 11 and 25, with the linked James Legge edition as a source reference.',
      verses: [
        {
          heading: 'Philosophical Foundation',
          lines: [
            { id: '2527dda1-8ed5-45a4-aa67-8ec72ad84be3', text: 'Chapters 11 and 25 offer different images. Chapter 11 describes the use of a wheel’s hub, a vessel’s hollow, and a room’s space. Chapter 25 places humanity, Earth, Heaven, and the Way in a larger order. This companion reads them together as prompts about room and belonging; those words are its interpretation, not a direct translation.' },
            { id: '91631c01-6671-4801-8fb5-4fd5b8b2926e', text: 'One modern application is to ask whether added commitments leave enough space for a life to work. The old images invite this question; they do not diagnose modern people or prescribe one ideal amount of possessions.' },
          ],
        },
        {
          heading: 'The Contemporary Current',
          lines: [
            { id: 'aaea3d5c-9fee-4c76-8272-831d90ce3a1f', text: 'A contemporary lens on attention economies is that feeds can make comparison and urgency hard to escape. Chapter 11’s empty-room image can help a reader reflect on that pressure; this modern application is not a claim made by the ancient text.' },
            { id: '813ca346-466c-41b9-8c7d-e96a1821da03', text: '“Enough” is not a number. It is a place — a settled recognition that the vessel of your life is already hollow in the right shape to be useful. Practices that relocate you there are unglamorous and undefeated: the cleared surface, the finished (not perfect) project, the phone in another room, the want-list that must age thirty days before it becomes a buy-list.' },
            { id: '9565544f-c036-421c-8ba7-f2bfa5282f09', text: 'Chapter 25 places the Way in a wider order. This companion takes that image as an invitation to notice one’s surroundings; it does not assume every reader shares the same spiritual beliefs.' },
          ],
        },
        {
          heading: 'The Soft Strength of Less',
          lines: [
            { id: 'e0b1c70b-8928-4d6b-85d2-9a4ede1e6543', text: 'This companion gathers adaptability, humility, and non-contention as images of soft strength. The metaphor can invite reflection on habits and wants; it does not treat material need as a moral failure.' },
            { id: '1f457e52-9dc6-4749-93e2-9ebde0d0f451', text: 'Try a modern reflection question: for each recurring want, ask “Which emptiness would this fill — and is that emptiness actually the useful part?” Needs and desires differ across people and circumstances; the question is for reflection, not judgment.' },
          ],
        },
      ],
      essence:
        'Chapter 11 links usefulness with what a form leaves open. This companion extends that image into a question about space and commitments. “Enough” is a personal reflection, not a universal measure of a good life.',
      deeper: [
        'Chapter 11 links a form’s usefulness to what it leaves open. A comparison with modern minimalism is an analogy only; it does not claim direct influence or that one tradition discovered the idea first.',
        'This chapter does not make a universal claim about consumption or well-being. Its invitation is to examine how one particular want fits within a reader’s actual needs and resources.',
        'Chapter 8’s non-contention and Chapter 11’s useful emptiness can be read together as images of soft strength. This is a contemporary synthesis across passages, not a claim that they state one doctrine.',
      ],
      perspectives: [
        { label: 'Daoist', text: 'Return to the uncarved block (pu): simplicity not as poverty but as undifferentiated potential.' },
        { label: 'Stoic (compare)', text: 'Seneca also contrasts material need with continual craving. This is a comparison with Stoic writing, not a shared historical source or identical teaching.' },
        { label: 'Justice note', text: 'Contentment-talk must never shame real need. The teaching addresses manufactured want amid sufficiency — not poverty, which deserves remedy, not sermons.' },
      ],
      bringToLife: [
        { title: 'The thirty-day list', text: 'Put a non-essential want on a dated list. If it still feels useful after thirty days, consider it again. Keep or discard the idea without shame.' },
        { title: 'The one clear surface', text: 'If it suits your space, leave one small surface clear for a day. Notice whether the open area changes how you use the room.' },
        { title: 'Enough, stated', text: 'Write what “enough” might mean for one area of life, such as free time or spending. Treat the answer as personal and revisable.' },
      ],
      reflection: {
        questions: [
          'What room in your life (literal or figurative) has lost its emptiness? What would one clear cubic foot change?',
          'Whose manufactured desire are you currently carrying as if it were your own?',
          'Describe your “Enough” in one paragraph. When did you last visit that place?',
        ],
        exercise: 'The Space Audit: if it suits your circumstances, clear one small surface, mute one optional feed or newsletter, or leave a short period unscheduled. Note what changes without treating less as a universal good.',
        journeyHook: '“Enough Is a Place” could anchor a Your Journey season on simplicity — audits, clearings, and contentment check-ins.',
      },
      livingPage: 'fibonacci-spiral',
      citations: [
        { title: 'James Legge, Tao Te Ching, Chapter 11', url: 'https://standardebooks.org/ebooks/laozi/tao-te-ching/james-legge/text/tao-te-ching#chapter-11' },
        { title: 'James Legge, Tao Te Ching, Chapter 25', url: 'https://standardebooks.org/ebooks/laozi/tao-te-ching/james-legge/text/tao-te-ching#chapter-25' },
        { title: 'Stanford Encyclopedia of Philosophy: Daoism', url: 'https://plato.stanford.edu/archives/spr2024/entries/daoism/' },
      ],
      connections: [
        { bookId: 'tao-te-ching', chapterId: 'legge-11', reason: 'Read Legge’s Chapter 11 on the uses of empty space.' },
        { bookId: 'tao-te-ching', chapterId: 'legge-25', reason: 'Read Legge’s Chapter 25 on the Way and what is natural.' },
        { bookId: 'sacred-geometry-primer', chapterId: 'sg-2', reason: 'Explore mathematical spiral models and where they apply in nature.' },
        { bookId: 'ecclesiastes', chapterId: 'kjv-1', reason: '“The eye is not satisfied with seeing” — Hebrew wisdom on the same treadmill.' },
      ],
    },
  ],
};
