import type { Metadata } from 'next';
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

const dateLabel = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

export default function JournalIndex() {
  return (
    <main className="journal-shell">
      <header className="journal-hero">
        <p className="journal-kicker">INNER ORBIT · FIELD NOTES</p>
        <h1>Celestial Journal</h1>
        <p className="journal-lede">A place to learn, compare traditions carefully, and follow the ideas behind Inner Orbit’s tools.</p>
        <p className="journal-draft-note">Editorial preview. Individual bylines and qualified review remain pending.</p>
      </header>

      <nav className="journal-categories" aria-label="Journal categories">
        <span>Browse by topic</span>
        {journalCategories.map(category => <a key={category} href={`#${category.toLowerCase().replaceAll(' ', '-')}`}>{category}</a>)}
      </nav>

      {journalCategories.map(category => {
        const articles = journalArticles.filter(article => article.category === category);
        return (
          <section className="journal-category" id={category.toLowerCase().replaceAll(' ', '-')} key={category} aria-labelledby={`journal-${category.toLowerCase().replaceAll(' ', '-')}`}>
            <h2 id={`journal-${category.toLowerCase().replaceAll(' ', '-')}`}>{category}</h2>
            <div className="journal-grid">
              {articles.map(article => (
                <article className="journal-card" key={article.slug}>
                  <p className="journal-card-category">{article.category}</p>
                  <h3><a href={`/journal/${article.slug}`}>{article.title}</a></h3>
                  <p>{article.description}</p>
                  <p className="journal-card-meta">Drafted {dateLabel(article.draftedAt)} · {article.authorDisclosure}</p>
                  <a className="journal-read-link" href={`/journal/${article.slug}`}>Read field note <span aria-hidden="true">↗</span></a>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}
