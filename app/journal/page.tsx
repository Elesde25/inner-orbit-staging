import type { Metadata } from 'next';
import Link from 'next/link';
import { isJournalArticleIndexable, journalArticles, journalCategories } from '@/lib/journal';
import './journal.css';

export const metadata: Metadata = {
  title: 'Celestial Journal — Inner Orbit',
  description: 'Learning, careful comparisons, and product notes from Inner Orbit.',
  openGraph: {
    title: 'Celestial Journal — Inner Orbit',
    description: 'Learning, careful comparisons, and product notes from Inner Orbit.',
    type: 'website',
  },
  robots: { index: journalArticles.some(article => isJournalArticleIndexable(article)), follow: true },
};

const shelves = {
  Learning: { mark: '✦', intro: 'Start with the sky and learn how to read it.', art: 'celestial-panorama.webp' },
  Comparisons: { mark: '◇', intro: 'Put ideas side by side and see what each reveals.', art: 'nebula-cloud.webp' },
  'Product notes': { mark: '✧', intro: 'See how the tools behind Inner Orbit work.', art: 'celestial-destinations.webp' },
} as const;
const categoryId = (category: string) => category.toLowerCase().replaceAll(' ', '-');

export default function JournalIndex() {
  return (
    <>
      <nav className="io-section-nav" aria-label="Journal topics">
        {journalCategories.map(category => <a key={category} href={`#${categoryId(category)}`}><span aria-hidden="true">{shelves[category].mark}</span> {category}</a>)}
      </nav>
    <main className="journal-shell journal-index">
      <header className="journal-hero">
        <div className="journal-hero-content">
          <p className="journal-kicker">FIELD NOTES FROM INNER ORBIT</p>
          <h1>Celestial <em>Journal</em></h1>
          <p className="journal-lede">Read the sky, explore different traditions, and get to know the tools you’re using.</p>
        </div>
      </header>



      {journalCategories.map(category => {
        const articles = journalArticles.filter(article => article.category === category);
        const shelf = shelves[category];
        return (
          <section className="journal-category" id={categoryId(category)} key={category} aria-labelledby={`journal-${categoryId(category)}`}>
            <header className="journal-shelf-heading">
              <span aria-hidden="true">{shelf.mark}</span>
              <div><h2 id={`journal-${categoryId(category)}`}>{category}</h2><p>{shelf.intro}</p></div>
            </header>
            <div className="journal-grid">
              {articles.map(article => (
                <article className="journal-card" key={article.slug}>
                  <div className="journal-card-sky" style={{ backgroundImage: `linear-gradient(155deg,#19102a27,#241435ad),url(/assets/${shelf.art})` }} aria-hidden="true"><span>{shelf.mark}</span></div>
                  <h3><a className="journal-card-link" href={`/journal/${article.slug}`}>{article.title}</a></h3>
                  <p>{article.description}</p>
                  <span className="journal-card-cta" aria-hidden="true">Read field note</span>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </main>
    </>
  );
}
