import Link from 'next/link';
import type { Metadata } from 'next';
import './philosophy.css';

export const metadata: Metadata = {
  title: 'Our Philosophy — Inner Orbit',
  description: 'Inner Orbit’s two-part mission: meet yourself with care, then carry that care into the world.',
  robots: { index: false, follow: true },
  openGraph: {
    title: 'Our Philosophy — Inner Orbit',
    description: 'Meet yourself with care. Carry that care into the world.',
    type: 'website',
  },
};

const activities = [
  {
    number: '01',
    title: 'Pause and notice',
    copy: 'The Resonance Engine offers a few optional questions about what feels meaningful now. Skip any question or choose another path.',
    href: '/#resonance',
    link: 'Explore a reflection',
  },
  {
    number: '02',
    title: 'Choose one small step',
    copy: 'Your Journey turns a theme into practical experiments in creativity, connection, or clarity. You decide what fits and what to leave.',
    href: '/#journey',
    link: 'Explore Your Journey',
  },
  {
    number: '03',
    title: 'Keep what matters',
    copy: 'The Blueprint brings selected themes together as prompts. Your experience and choices remain more important than any interpretation.',
    href: '/#blueprint',
    link: 'Visit Your Blueprint',
  },
];

export default function PhilosophyPage() {
  return (
    <main className="philosophy-page">
      <Link className="philosophy-home" href="/#home">INNER ORBIT <span aria-hidden="true">✧</span> <span>Return to your universe</span></Link>

      <header className="philosophy-hero">
        <p className="philosophy-kicker">OUR PHILOSOPHY · A UNIVERSE WITHIN</p>
        <h1>Meet yourself<br /><em>with care.</em></h1>
        <p className="philosophy-intro">The universe can be a mirror for curiosity. The meaning, dignity, and choices are yours.</p>
      </header>

      <section className="philosophy-mission" aria-labelledby="philosophy-mission-title">
        <div className="philosophy-section-heading">
          <p className="philosophy-kicker">TWO DIRECTIONS · ONE PRACTICE</p>
          <h2 id="philosophy-mission-title">Care begins within.<br /><em>It can travel outward.</em></h2>
        </div>
        <div className="philosophy-pillars">
          <article className="philosophy-pillar">
            <span className="philosophy-index">01 · INWARD</span>
            <h3>Self-acceptance and inner peace</h3>
            <p>Make room to see yourself as you are: changing, imperfect, and still worthy of care. Acceptance does not require approving every choice. It can help you look honestly at what you want to keep, repair, or change.</p>
            <p>Inner peace is an intention, not a promised result or a mood you must maintain. Begin with one pause, one honest question, or one next step that feels possible.</p>
          </article>
          <article className="philosophy-pillar">
            <span className="philosophy-index">02 · OUTWARD</span>
            <h3>Empathy and compassion</h3>
            <p>Meet another person with curiosity about their experience. Compassion can turn that attention into care, while leaving room for consent, boundaries, accountability, and repair.</p>
            <p>Connection does not require sameness. Listen without assuming you already know what another person feels or needs.</p>
          </article>
        </div>
      </section>

      <section className="philosophy-symbols" aria-label="Inner Orbit themes">
        <article>
          <span className="philosophy-symbol" aria-hidden="true">✧</span>
          <div><h2>Your inner spark</h2><p>A metaphor for the curiosity, perspective, and possibility you bring. No chart, score, or guide can measure your worth or define your whole story.</p></div>
        </article>
        <article>
          <span className="philosophy-symbol" aria-hidden="true">◌</span>
          <div><h2>Our collective constellation</h2><p>A picture of connection made through many distinct lives. We can share a sky without sharing the same beliefs, history, or path.</p></div>
        </article>
      </section>

      <section className="philosophy-activities" aria-labelledby="philosophy-activities-title">
        <div className="philosophy-section-heading">
          <p className="philosophy-kicker">IDEAS INTO DAILY LIFE</p>
          <h2 id="philosophy-activities-title">Small steps make this real.</h2>
          <p>Choose an activity because it fits today. You can stop, skip, or choose another one at any time.</p>
        </div>
        <div className="philosophy-activity-grid">
          {activities.map(activity => (
            <article className="philosophy-activity" key={activity.number}>
              <span className="philosophy-index">{activity.number}</span>
              <h3>{activity.title}</h3>
              <p>{activity.copy}</p>
              <Link href={activity.href}>{activity.link} <span aria-hidden="true">↗</span></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="philosophy-guidelines" aria-labelledby="philosophy-guidelines-title">
        <p className="philosophy-kicker">HOW WE TRY TO SHOW UP</p>
        <h2 id="philosophy-guidelines-title">A few promises for the words we use.</h2>
        <ul>
          <li><strong>Invite, don’t prescribe.</strong> Offer options and questions. Let each person choose their meaning.</li>
          <li><strong>Keep claims in bounds.</strong> Astrology, numerology, and spiritual symbols are lenses for reflection here. They do not diagnose, predict with certainty, or replace professional care.</li>
          <li><strong>Respect difference.</strong> Name traditions and sources with care. Do not flatten distinct teachings into one universal answer.</li>
          <li><strong>Make care practical.</strong> Connect an idea to a small action, while leaving room for limits, rest, and asking for support.</li>
          <li><strong>Do not rank human worth.</strong> Progress indicators describe chosen activities, never a person’s value or spiritual standing.</li>
        </ul>
        <details className="philosophy-sources">
          <summary>Read about the language behind our care principles</summary>
          <p>These sources inform careful wording. They do not validate every Inner Orbit activity or promise a particular outcome.</p>
          <a href="https://dictionary.apa.org/self-compassion" target="_blank" rel="noopener noreferrer">American Psychological Association · self-compassion</a>
          <a href="https://doi.org/10.1016/j.cpr.2016.05.004" target="_blank" rel="noopener noreferrer">Strauss et al. · review of compassion definitions</a>
          <a href="https://doi.org/10.1146/annurev-psych-032420-031047" target="_blank" rel="noopener noreferrer">Neff · review of self-compassion theory and research</a>
        </details>
      </section>

      <footer className="philosophy-closing">
        <p className="philosophy-kicker">DISCOVER · UNDERSTAND · BECOME</p>
        <h2>The sky can inspire.<br /><em>Your life is yours to shape.</em></h2>
        <Link href="/#journey">Find a small next step <span aria-hidden="true">↗</span></Link>
      </footer>
    </main>
  );
}
