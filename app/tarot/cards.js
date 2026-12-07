const majors = [
 ['The Fool','Beginnings','A possibility becomes real when you take the first step. Curiosity can travel with caution.','Notice where hesitation is protecting you and where it is keeping you still.','What is a small first step you can safely afford?'],
 ['The Magician','Resourcefulness','Bring intention and skill together. Start with the tools already on the table.','Attention may be scattered or a promise may be outpacing the skill behind it.','Which tool or skill could you put to work today?'],
 ['The High Priestess','Inner listening','Make space to notice what a quick answer would overlook. Silence can hold information.','Separate an intuition from the fear or wish that may be coloring it.','What do you notice when you stop trying to answer immediately?'],
 ['The Empress','Nurture','Creativity and care grow through steady nourishment. Give a living thing room to develop.','Care can turn into overgiving. Give some of that attention back to yourself.','What would make this easier to sustain?'],
 ['The Emperor','Structure','Clear boundaries and reliable routines can protect what you are building.','A structure may be too rigid or a missing boundary may be creating confusion.','Where would a clearer agreement help?'],
 ['The Hierophant','Tradition','A teacher, shared practice, or inherited structure can help you learn.','Examine a rule you inherited and decide which parts you still stand behind.','What does this tradition offer, and where do you need your own judgment?'],
 ['The Lovers','Alignment','This card asks what you are willing to choose and what that choice says about your values.','A mismatch between values and actions may need a candid conversation.','Which choice fits the values you want to live by?'],
 ['The Chariot','Direction','Progress takes coordination. Name a direction so competing impulses can pull together.','Trying to force momentum may be scattering the energy you need.','What single direction would organize your next move?'],
 ['Strength','Gentle courage','Patience, self-trust, and compassionate restraint can meet a difficult instinct.','Doubt or exhaustion may make gentleness feel out of reach. Start by restoring capacity.','What would a firm and kind response look like?'],
 ['The Hermit','Solitude','Step back from the noise long enough to find your own bearings.','Solitude may be becoming isolation, or noise may be crowding out needed reflection.','Where could you make quiet time and still stay connected?'],
 ['Wheel of Fortune','Changing conditions','Cycles turn and circumstances shift. Make a plan that can move with them.','Resistance can keep you tied to a pattern whose conditions have already changed.','What is within your control as conditions change?'],
 ['Justice','Accountability','Weigh evidence, consequences, and competing needs. Tell the truth about your own part.','A decision may be missing information, fairness, or accountability.','Whose perspective or evidence is missing?'],
 ['The Hanged Man','Perspective','A pause can interrupt an unhelpful pattern and let another angle emerge.','Waiting can become avoidance. Check whether the pause still serves a purpose.','How does the situation look if you set aside your first explanation?'],
 ['Death','Transition','An ending makes room for a changed life. This card commonly points to transition.','Holding on may be keeping an ending in limbo. Notice what is already changing.','What deserves a respectful goodbye?'],
 ['Temperance','Integration','Combine differences gradually and adjust the proportions as you go.','A swing between extremes may need a steadier rhythm.','What two needs could you honor in smaller doses?'],
 ['The Devil','Attachment','Name the habit, bargain, or pressure that keeps pulling you back. Naming it creates options.','You may be loosening an attachment or overlooking a dependency that needs attention.','What makes this pattern hard to leave, and what support could help?'],
 ['The Tower','Disruption','A sudden break can expose what the old structure could no longer hold. Start with what needs care.','A warning may be easier to address now than after it grows.','What needs immediate attention, and what can wait?'],
 ['The Star','Renewal','After strain, hope may return through small, ordinary acts of restoration.','Hope can feel distant when reserves are low. Give recovery a concrete form.','What modest act would help you trust tomorrow a little more?'],
 ['The Moon','Uncertainty','Imagination and unease can coexist. Move gently while information remains incomplete.','Something may be coming into focus, but check the difference between evidence and assumption.','What can you verify before deciding?'],
 ['The Sun','Vitality','Recognize what is going well and give yourself permission to enjoy it openly.','Joy may be muted or expectations may be brighter than the facts. Look for what is genuinely good.','What deserves a moment of uncomplicated appreciation?'],
 ['Judgement','Reassessment','Look honestly at what you have learned and decide what you want to answer for now.','Harsh self-judgment can drown out the lesson. Separate responsibility from punishment.','Which past choice can inform your next one?'],
 ['The World','Completion','A cycle reaches integration. Acknowledge the work and make room for what follows.','A loose end may need closure, or you may be waiting for a perfect finish.','What would let you close this chapter well?'],
];

const ranks = ['Ace','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Page','Knight','Queen','King'];
const suits = {
 Wands: [
 ['Inspiration','Give a fresh creative impulse one concrete outlet.','An exciting idea may need rest or a smaller starting point.','What could you start before your energy disperses?'],
 ['Planning','Look beyond what is familiar and sketch a next horizon.','A safe choice may reflect fear more than preference.','What would make a wider choice possible?'],
 ['Expansion','Something you set in motion is now reaching beyond you.','A delay may call for a better route or a closer look at expectations.','Where do you need to look farther ahead?'],
 ['Celebration','Notice a milestone and the people or place that helped you reach it.','An unstable foundation or private victory may need a different kind of acknowledgment.','Who would you like to thank or celebrate with?'],
 ['Creative friction','Competing approaches can sharpen an idea if you keep the discussion fair.','Avoidance can move the conflict inward. A quieter conversation may help.','Which disagreement could become useful feedback?'],
 ['Recognition','Enjoy being seen for effort and share credit where it belongs.','External approval may be missing or carrying too much weight.','What success still matters if nobody applauds?'],
 ['Conviction','Protect what matters while leaving room to learn from a challenge.','Defending every position can exhaust you. Choose the boundary that matters.','What is worth holding your ground for?'],
 ['Momentum','Quick movement rewards a clear message and an uncluttered plan.','Haste or mixed signals may leave something important behind.','What needs to be communicated clearly before you move?'],
 ['Resilience','You can stay alert without asking yourself to stay on guard forever.','Fatigue may be making every challenge feel like the last one.','What would help you protect your energy?'],
 ['Burden','Look at what you carry and which responsibilities could be shared.','Dropping a load can free capacity, while avoidance may shift it to someone else.','What can you delegate, decline, or finish?'],
 ['Exploration','Follow a spark with an experiment small enough to learn from.','Newness can lose its shine before a practice takes shape.','What would be fun to try once?'],
 ['Bold action','Put enthusiasm behind a direction and check who else is affected.','Speed and confidence may be arriving before consideration.','What would slow you down just enough to aim well?'],
 ['Creative confidence','Take up space and invite others into their own confidence.','Comparison may be dimming the energy you usually share.','Where can you show up more fully?'],
 ['Vision','Take responsibility for a direction and give others room to contribute.','Control or impatience may be narrowing a vision with room to grow.','What can you lead without doing everything yourself?'],
 ],
 Cups: [
 ['Emotional opening','Give a new feeling or connection space without demanding a result.','Feelings may need a private outlet before you can share them.','What feeling is asking for your attention?'],
 ['Reciprocity','Mutual effort and care can deepen an honest connection.','An imbalance may need to be named gently.','What would make this exchange feel mutual?'],
 ['Community','Shared celebration can restore a sense of belonging.','A group dynamic may feel crowded or leave someone out.','Who helps you feel at home among others?'],
 ['Disengagement','A pause can help you distinguish boredom from a genuine need for change.','Interest may be returning as you notice an option you once dismissed.','What have you stopped noticing?'],
 ['Grief','Make room for disappointment before asking yourself to see what remains.','Acceptance can begin with a small turn toward available support.','What hurts, and what is still here beside it?'],
 ['Memory','An old joy or familiar kindness may have something to offer now.','Nostalgia may be making the present hard to see clearly.','What part of the past would you carry forward on purpose?'],
 ['Possibility','Many choices compete for attention. Examine what each one would require.','A fog of options may be clearing, or indecision may be protecting a fantasy.','Which option survives a practical check?'],
 ['Walking away','Leaving something once meaningful can be a step toward a truer fit.','You may be stuck between leaving and giving a commitment another chance.','What would you need to know before you decide to stay or go?'],
 ['Contentment','Pause over a satisfaction you can recognize in the present.','Getting what you wanted may raise a question about what you needed.','What actually makes you feel satisfied?'],
 ['Shared belonging','A sense of home is built through mutual care and repeated small choices.','An ideal of harmony may be masking a tension that deserves attention.','What daily action supports the kind of belonging you want?'],
 ['Tender curiosity','Welcome an unexpected feeling, image, or invitation with some playfulness.','A fear of looking foolish may keep a feeling from finding words.','What would you say if the first draft could be imperfect?'],
 ['Invitation','Follow inspiration or affection while checking it against real commitments.','An appealing story may be moving faster than the facts.','What would make this gesture sincere and sustainable?'],
 ['Empathy','Meet emotion with steady attention and keep your own needs in view.','Absorbing everyone else’s feelings can blur your own limits.','How can you offer care without taking everything on?'],
 ['Emotional steadiness','Let a feeling inform your response without making it decide for you.','Suppression or a sudden reaction may be crowding out a measured reply.','What would responding after a pause make possible?'],
 ],
 Swords: [
 ['Clarity','Name the issue plainly and distinguish a clear thought from a sharp tone.','Confusion or hasty words may be muddying the point.','What is the most precise way to state the issue?'],
 ['Stalemate','Competing needs can make a decision feel frozen. Find the information you lack.','Avoiding the choice may be costing more than facing uncertainty.','What one fact would make this choice easier?'],
 ['Heartache','A painful truth deserves time and care. Allow the feeling before explaining it away.','Healing can be underway even if an old hurt still returns.','What would make it safer to acknowledge what hurts?'],
 ['Rest','Step away from conflict and give your mind time to settle.','Restlessness may signal that you need a deeper break or gradual reentry.','What can wait until you are rested?'],
 ['Cost of winning','A victory can cost more than the point was worth. Look at the relationship afterward.','Repair may be possible when you stop trying to prove the score.','What outcome would matter more than being right?'],
 ['Passage','Move toward steadier ground at the pace the situation allows.','Leaving may be difficult when unresolved business travels with you.','What support would make the crossing easier?'],
 ['Strategy','Think carefully about disclosure, timing, and whose trust is involved.','Keeping something hidden may be heavier than an honest conversation.','What information belongs with whom?'],
 ['Limiting beliefs','A constraint can be real even while some options remain unexamined.','A small opening may appear once you question a familiar conclusion.','Which limitation might have more room than you first thought?'],
 ['Worry','Put a worry into words and distinguish what is feared from what is happening.','Naming a fear can ease it, while carrying it alone can intensify it.','Who or what can help you reality-check the worry?'],
 ['Finality','Recognize when a pattern has reached its end and tend to the immediate aftermath.','Recovery may have started, or a finished struggle may still be demanding your attention.','What is the smallest sign of recovery you can support?'],
 ['Inquiry','Ask the difficult question, listen carefully, and check what you hear.','Quick opinions or secondhand information may need verification.','What can you ask before you decide what is true?'],
 ['Urgency','A clear aim can benefit from decisiveness if the pace fits the stakes.','Urgency can turn into recklessness or a rush to argue.','What deserves one more look before the leap?'],
 ['Discernment','Speak with precision and hold a fair boundary.','A necessary boundary can harden into a cutting judgment.','Where can you be clear and humane at the same time?'],
 ['Principled judgment','Use evidence and consistent standards in a decision that affects others.','An argument may be technically neat and still miss its human consequences.','How would you explain your decision to everyone it affects?'],
 ],
 Pentacles: [
 ['Material opportunity','A practical beginning asks for time, attention, and a plan.','The offer may need a closer look at cost, readiness, or sustainability.','What can you build from the resources you already have?'],
 ['Balancing demands','Adjust to competing commitments while keeping essential things steady.','Too many moving pieces may require a simpler schedule.','Which commitment could you make lighter?'],
 ['Collaboration','Skill grows through feedback and cooperation across different roles.','An unclear role or uneven contribution may be slowing the work.','What would make collaboration more specific?'],
 ['Security','Protect resources while noticing where caution begins to squeeze out generosity.','Fear of loss may be dictating choices beyond what the risk warrants.','What needs protection, and what can circulate?'],
 ['Hardship','Name where support is scarce and look for concrete help you can access.','A practical source of relief may be opening even if recovery takes time.','What assistance can you ask for directly?'],
 ['Giving and receiving','Generosity works best when expectations and power are visible.','An uneven exchange may carry debts that were never spoken aloud.','What makes this help feel fair?'],
 ['Patient assessment','Pause to see what your sustained effort is producing.','Waiting longer may cost more than adjusting a method that is not working.','What evidence would tell you to continue or change course?'],
 ['Practice','Repetition and feedback can turn an ordinary effort into craft.','Perfectionism or boredom may be stealing attention from the learning.','What small part of this skill can you practice deliberately?'],
 ['Self-reliance','Enjoy what patient effort has made possible and consider how to protect your time.','An appearance of independence may be hiding pressure or overwork.','Which success has given you more freedom?'],
 ['Legacy','Think about what your choices build for the people and places that outlast the moment.','An inherited expectation may conflict with the stability you want to create.','What would you like this effort to leave behind?'],
 ['Apprenticeship','Treat a practical interest as a skill you can begin learning.','The next step may be too vague or too big to turn into practice.','What is one lesson you could make time for this week?'],
 ['Steady work','A dependable pace can carry an unglamorous task to completion.','Routine may be slipping into stagnation or overwork.','What repeatable step would move this forward?'],
 ['Practical care','Attend to bodies, homes, and resources with the same care you give an idea.','Caring for a household or team may leave your own needs unattended.','What practical act of care would help you as well?'],
 ['Stewardship','Manage what you have with a long view and clear responsibility.','Material control may be crowding out connection or flexibility.','How could a resource create stability beyond your own needs?'],
 ],
};

export const cards = [
 ...majors.map(([name, theme, upright, reversed, prompt]) => ({name, group:'Major Arcana', theme, upright, reversed, prompt})),
 ...Object.entries(suits).flatMap(([group, entries]) => entries.map(([theme, upright, reversed, prompt], i) => ({
   name:`${ranks[i]} of ${group}`, group, theme, upright, reversed, prompt,
 }))),
];

export const reversalThemes = [
 'Hesitation','Scattered effort','Doubt','Overgiving','Rigidity','Questioned rules','Misalignment','Lost direction',
 'Low reserves','Isolation','Resistance','Unfairness','Avoidance','Holding on','Imbalance','Dependency','Ignored warning',
 'Fading hope','Lingering confusion','Muted joy','Harsh self-judgment','Loose ends',
 'False start','Fear of change','Delayed progress','Shaky foundations','Avoided conflict','Approval seeking','Defensiveness',
 'Haste','Exhaustion','Dropped duties','Fading interest','Recklessness','Comparison','Overcontrol',
 'Private feelings','Uneven care','Exclusion','Renewed interest','Gradual acceptance','Nostalgia','Indecision',
 'Uncertain departure','Unmet needs','Hidden tension','Fear of exposure','A seductive story','Blurred boundaries','Suppression',
 'Mixed messages','Delayed choice','Lingering hurt','Restlessness','Possible repair','Unfinished business','Costly secrecy',
 'Emerging options','Sharing a worry','Slow recovery','Unverified claims','Rash action','Cutting judgment','Cold logic',
 'Hidden costs','Overcommitment','Unclear roles','Fear of loss','Practical relief','Uneven exchange','Change of method',
 'Perfectionism','Overwork','Inherited pressure','Vague plans','Stagnation','Overextended care','Control of resources',
];

export const decks = [
 {id:'inner-orbit-official',name:'Inner Orbit Tarot',description:'The official deck with constellation figures, gold borders, and a zodiac back.',preview:17,back:true},
 {id:'inner-orbit',name:'Inner Orbit Illustrated',description:'Lunar phases, gold borders, and celestial scenes across all 78 cards.',preview:17,back:true},
 {id:'classic',name:'Rider–Waite–Smith',description:'Pamela Colman Smith’s illustrated scenes from the historical deck.',preview:19},
 {id:'besancon',name:'Tarot de Besançon',description:'Lequart’s French-pattern deck with Juno, Jupiter, and traditional suit emblems.',preview:17,variants:{2:'Juno',5:'Jupiter'}},
 {id:'vieville',name:'Tarot de Viéville',description:'A seventeenth-century Paris deck with distinctive woodcut scenes.',preview:18},
 {id:'study',name:'Inner Orbit Practice Tarot',description:'Purple and gold cards with upright and reversed study cues.',preview:1,back:true,format:'svg'},
];

export function cardImage(deckId, index) {
 const format = decks.find(deck => deck.id === deckId)?.format ?? 'webp';
 const filename = index === 'back' ? 'back' : String(index).padStart(2,'0');
 return `/tarot-assets/decks/${deckId}/${filename}.${format}`;
}
