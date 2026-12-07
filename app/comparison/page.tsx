import Link from 'next/link';
import './comparison.css';

type Mark = 'full' | 'partial' | 'unavailable' | 'unverified';
type Feature = { group: string; name: string; cells: [Mark, Mark, Mark, Mark, Mark, Mark]; note?: string };

const columns = ['Inner Orbit', 'Co–Star', 'CHANI', 'TimePassages', 'Astro.com', 'Numerology.com'];
const marks: Record<Mark, string> = { full: '✓', partial: '◐', unavailable: '×', unverified: '—' };
const labels: Record<Mark, string> = { full: 'Full', partial: 'Partial', unavailable: 'Unavailable', unverified: 'Not verified' };

const features: Feature[] = [
  { group: 'ASTROLOGY', name: 'Calculated birth chart', cells: ['full', 'full', 'full', 'full', 'full', 'unverified'] },
  { group: 'ASTROLOGY', name: 'Ascendant and houses', cells: ['full', 'full', 'full', 'full', 'full', 'unverified'], note: 'Birth-time dependent; unknown-time charts should omit these.' },
  { group: 'ASTROLOGY', name: 'Chart settings and technical detail', cells: ['partial', 'unverified', 'partial', 'full', 'full', 'unverified'] },
  { group: 'ASTROLOGY', name: 'Current planetary transits', cells: ['partial', 'full', 'full', 'full', 'full', 'unverified'] },
  { group: 'ASTROLOGY', name: 'Daily astrology or numerology guidance', cells: ['unavailable', 'full', 'full', 'full', 'full', 'full'] },
  { group: 'ASTROLOGY', name: 'Secondary progressions', cells: ['unavailable', 'unverified', 'unverified', 'full', 'full', 'unverified'] },
  { group: 'ASTROLOGY', name: 'Personalized forecasts', cells: ['unavailable', 'unverified', 'full', 'full', 'full', 'unverified'] },
  { group: 'ASTROLOGY', name: 'Compatibility or relationship insights', cells: ['partial', 'partial', 'unverified', 'full', 'full', 'full'], note: 'The private review can calculate two-person synastry. The comparison is not a public release claim.' },
  { group: 'ASTROLOGY', name: 'Saved chart profiles', cells: ['partial', 'partial', 'partial', 'full', 'full', 'unverified'] },
  { group: 'NUMEROLOGY', name: 'Core number calculations', cells: ['full', 'unverified', 'unverified', 'unverified', 'unverified', 'full'] },
  { group: 'NUMEROLOGY', name: 'Name-based numerology', cells: ['full', 'unverified', 'unverified', 'unverified', 'unverified', 'full'] },
  { group: 'NUMEROLOGY', name: 'Personal cycles or daily number', cells: ['partial', 'unverified', 'unverified', 'unverified', 'unverified', 'full'] },
  { group: 'NUMEROLOGY', name: 'Numerology learning and interpretation', cells: ['partial', 'unverified', 'unverified', 'unverified', 'unverified', 'full'] },
  { group: 'REFLECTION', name: 'Private journaling and prompts', cells: ['full', 'unverified', 'full', 'unverified', 'unverified', 'unverified'] },
  { group: 'REFLECTION', name: 'Guided growth pathway', cells: ['full', 'unverified', 'partial', 'unverified', 'unverified', 'unverified'] },
  { group: 'REFLECTION', name: 'Meditations, rituals, or audio practices', cells: ['unavailable', 'unverified', 'full', 'unverified', 'unverified', 'unverified'] },
  { group: 'CONTENT', name: 'Long-form reading library', cells: ['full', 'partial', 'full', 'full', 'full', 'full'] },
  { group: 'CONTENT', name: 'Sacred geometry collection', cells: ['partial', 'unverified', 'unverified', 'unverified', 'unverified', 'unverified'] },
  { group: 'CONTENT', name: 'Gnostic and Nag Hammadi learning', cells: ['partial', 'unverified', 'unverified', 'unverified', 'unverified', 'unverified'] },
  { group: 'EXPERIENCE', name: 'Interactive visual chart', cells: ['full', 'full', 'full', 'full', 'full', 'unverified'] },
  { group: 'EXPERIENCE', name: 'Immersive 3D environment', cells: ['full', 'unverified', 'unverified', 'unverified', 'unverified', 'unverified'] },
  { group: 'EXPERIENCE', name: 'Custom avatar and celestial space', cells: ['full', 'unverified', 'unverified', 'unverified', 'unverified', 'unverified'] },
  { group: 'EXPERIENCE', name: 'Cross-device account sync', cells: ['partial', 'unverified', 'unverified', 'full', 'full', 'unverified'] },
  { group: 'EXPERIENCE', name: 'User-controlled data and privacy tools', cells: ['partial', 'unverified', 'unverified', 'unverified', 'unverified', 'unverified'] },
  { group: 'ACCESS', name: 'Free entry point', cells: ['full', 'full', 'full', 'full', 'full', 'full'] },
];

const sources = [
  { name: 'Inner Orbit', href: '/#directory', detail: 'Current local prototype routes and source code; planned work is excluded.' },
  { name: 'Co–Star', href: 'https://www.costarastrology.com/faq/', detail: 'Official FAQ and advanced reading pages; U.S. App Store listing checked for optional prices.' },
  { name: 'CHANI', href: 'https://www.chani.com/app', detail: 'Official app feature page and U.S. App Store listing checked for subscription prices.' },
  { name: 'TimePassages', href: 'https://timepassages.astrograph.com/astrology-software', detail: 'Official feature and subscription help pages; U.S. App Store listing checked for prices.' },
  { name: 'Astro.com', href: 'https://www.astro.com/free/free_chart_j.htm?lang=e&nhor=432572', detail: 'Official free chart, horoscope, and ASTRODIENST+ pages.' },
  { name: 'Numerology.com', href: 'https://www.numerology.com/', detail: 'Official calculators, chart explanations, daily number, and readings pages.' },
];

export const metadata = {
  title: 'Astrology and Numerology Feature Comparison — Inner Orbit',
  description: 'Evidence-linked comparison of Inner Orbit and five astrology or numerology platforms.',
};

export default function ComparisonPage() {
  return (
    <main className="comparison-page">
      <header className="comparison-hero">
        <Link className="comparison-back" href="/#directory">← Inner Orbit</Link>
        <span className="comparison-eyebrow">A FIELD GUIDE · UPDATED NOVEMBER 26, 2026</span>
        <h1>Different tools.<br /><em>Different kinds of depth.</em></h1>
        <p>Compare documented features across astrology and numerology products. Inner Orbit’s column describes the current local prototype, not a public launch.</p>
        <div className="comparison-proof"><span>06</span><small>PLATFORMS</small><span>25</span><small>FEATURES</small><span>05</span><small>OFFICIAL SOURCES</small></div>
      </header>

      <section className="comparison-frame" aria-labelledby="matrix-title">
        <div className="comparison-heading">
          <div><span className="comparison-eyebrow">THE FEATURE MATRIX</span><h2 id="matrix-title">A clearer view of the field.</h2></div>
          <p>We compare what each product documents. We do not score quality, accuracy, or personal fit.</p>
        </div>
        <ul className="comparison-legend" aria-label="Feature status key">
          {(Object.keys(marks) as Mark[]).map((mark) => <li key={mark} className={`mark-${mark}`}><span aria-hidden="true">{marks[mark]}</span>{labels[mark]}</li>)}
        </ul>
        <div className="comparison-table-scroll" role="region" aria-label="Scrollable feature comparison" tabIndex={0}>
          <table className="comparison-table">
            <caption>Feature comparison based on official product pages and current Inner Orbit code, reviewed November 26, 2026.</caption>
            <thead><tr><th scope="col">FEATURE</th>{columns.map((column, index) => <th scope="col" key={column} className={index === 0 ? 'io-column' : ''}>{column}{index === 0 && <small>LOCAL PROTOTYPE</small>}</th>)}</tr></thead>
            <tbody>{features.map((feature) => <tr key={feature.name}>
              <th scope="row"><span className="feature-group">{feature.group}</span>{feature.name}{feature.note && <small className="feature-note">{feature.note}</small>}</th>
              {feature.cells.map((mark, index) => <td key={`${feature.name}-${columns[index]}`} className={`mark-${mark} ${index === 0 ? 'io-column' : ''}`} aria-label={`${columns[index]}: ${labels[mark]}`}><span aria-hidden="true">{marks[mark]}</span><small>{labels[mark]}</small></td>)}
            </tr>)}</tbody>
          </table>
        </div>
        <p className="comparison-scroll-hint">On narrow screens, scroll sideways to compare every platform.</p>
      </section>

      <section className="comparison-notes">
        <article><span className="comparison-eyebrow">HOW TO READ THIS</span><h2>Evidence over guesswork.</h2><p><b>Full</b> means a feature is clearly documented. <b>Partial</b> means a narrower or prototype version exists. <b>Unavailable</b> means current product materials or code exclude it. <b>Not verified</b> means we found no clear statement in reviewed official sources; it does not mean the product lacks the feature.</p><p>“Full” describes feature presence, not accuracy or quality. Planned Inner Orbit features do not count as released. Competitor availability can vary by country, device, and subscription.</p></article>
        <article><span className="comparison-eyebrow">INNER ORBIT’S CURRENT SCOPE</span><h2>Broad, early, and still local.</h2><p>Inner Orbit combines chart exploration, name and date numerology, practical growth paths, a reading library, sacred geometry learning, an introductory Gnostic entry, and a seven-stage alchemy experience.</p><p>Its comparison limits matter: the Observatory offers calculated charts, while relationship pages use fictional examples. The Gnostic and geometry sections are small educational collections. No Inner Orbit public release or paid plan is represented here.</p></article>
      </section>

      <section className="comparison-pricing">
        <span className="comparison-eyebrow">PRICE SNAPSHOT · U.S. DOLLARS</span>
        <h2>Free doors, paid depths.</h2>
        <p>Checked November 26, 2026. Prices can change and can differ by country, platform, or offer.</p>
        <div className="price-grid">
          <p><b>Inner Orbit</b><span>Local prototype; no public price.</span></p>
          <p><b>Co–Star</b><span>Free install; U.S. App Store lists $8.99 monthly Pro-Star, $6.99 monthly Eros, and paid add-ons. Advanced readings cost $9.</span></p>
          <p><b>CHANI</b><span>Free features; U.S. App Store lists $11.99 monthly or $107.99 annually.</span></p>
          <p><b>TimePassages</b><span>Free install; U.S. App Store lists $7.99 monthly or $59.99 annually for Pro.</span></p>
          <p><b>Astro.com</b><span>Core charts free; ASTRODIENST+ lists $12.90 yearly.</span></p>
          <p><b>Numerology.com</b><span>Free tools and sign-up; reviewed public pages do not list report prices.</span></p>
        </div>
      </section>

      <section className="comparison-sources">
        <span className="comparison-eyebrow">SOURCES & DISCLOSURE</span>
        <h2>Where claims came from.</h2>
        <p>Created by Inner Orbit. This is a product-page comparison, not an independent audit or endorsement. We received no payment from listed products.</p>
        <ul>{sources.map((source) => <li key={source.name}><a href={source.href} target={source.href.startsWith('http') ? '_blank' : undefined} rel={source.href.startsWith('http') ? 'noopener noreferrer' : undefined}>{source.name} ↗</a><span>{source.detail}</span></li>)}</ul>
        <div className="comparison-source-links">
          <a href="https://www.costarastrology.com/advanced-readings" target="_blank" rel="noopener noreferrer">Co–Star advanced readings</a>
          <a href="https://apps.apple.com/us/app/co-star-personalized-astrology/id1264782561?platform=ipad" target="_blank" rel="noopener noreferrer">Co–Star U.S. App Store</a>
          <a href="https://apps.apple.com/us/app/chani-your-astrology-guide/id1532791252" target="_blank" rel="noopener noreferrer">CHANI U.S. App Store</a>
          <a href="https://support.astrograph.com/support/solutions/articles/66000519200-what-features-come-with-my-annual-subscription-" target="_blank" rel="noopener noreferrer">TimePassages subscription features</a>
          <a href="https://apps.apple.com/us/app/timepassages-astrology/id488946918" target="_blank" rel="noopener noreferrer">TimePassages U.S. App Store</a>
          <a href="https://www.astro.com/horoscopesFree?lang=e&pa=nmo" target="_blank" rel="noopener noreferrer">Astro.com free horoscopes</a>
          <a href="https://www.astro.com/prod/pr_astroplus_e.htm" target="_blank" rel="noopener noreferrer">Astro.com ASTRODIENST+</a>
          <a href="https://www.numerology.com/articles/your-numerology-chart/" target="_blank" rel="noopener noreferrer">Numerology.com chart guide</a>
          <a href="https://www.numerology.com/articles/numerology-readings/" target="_blank" rel="noopener noreferrer">Numerology.com reading types</a>
        </div>
      </section>
    </main>
  );
}
