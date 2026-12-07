import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getJournalArticle, isJournalArticleIndexable, journalArticles } from '@/lib/journal';
import '../journal.css';

export function generateStaticParams() {
  return journalArticles.map(article => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getJournalArticle(slug);
  if (!article) return { title: 'Field note not found — Inner Orbit', robots: { index: false, follow: false } };
  const publicArticle = isJournalArticleIndexable(article);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const canonical = siteUrl ? new URL(`/journal/${article.slug}`, siteUrl).toString() : undefined;
  return {
    title: `${article.title} — Celestial Journal`,
    description: article.description,
    ...(canonical ? { alternates: { canonical } } : {}),
    robots: { index: publicArticle, follow: true },
    openGraph: { title: article.title, description: article.description, type: 'article' },
  };
}

const dateLabel = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

export default async function JournalArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getJournalArticle(slug);
  if (!article) notFound();
  const schema = isJournalArticleIndexable(article) ? {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    datePublished: article.publishedAt,
    dateModified: article.modifiedAt ?? article.publishedAt,
    author: article.authors!.map(author => ({ '@type': 'Person', name: author.name, ...(author.url ? { url: author.url } : {}) })),
    ...(process.env.NEXT_PUBLIC_SITE_URL ? { mainEntityOfPage: new URL(`/journal/${article.slug}`, process.env.NEXT_PUBLIC_SITE_URL).toString() } : {}),
  } : null;

  return (
    <>
    {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replaceAll('<', '\\u003c') }} />}
    <main className="journal-shell journal-article-shell">
      <nav className="journal-breadcrumb" aria-label="Breadcrumb"><Link href="/journal">Celestial Journal</Link><span aria-hidden="true">/</span><span>{article.category}</span></nav>
      <article className="journal-article">
        <header className="journal-article-header">
          <p className="journal-kicker">{article.category.toUpperCase()} · EDITORIAL PREVIEW</p>
          <h1>{article.title}</h1>
          <p className="journal-lede">{article.description}</p>
          <p className="journal-article-meta">{article.publishedAt ? `Published ${dateLabel(article.publishedAt)}` : `Drafted ${dateLabel(article.draftedAt)}`}<br />{article.authorDisclosure}</p>
        </header>

        <div className="journal-article-body">
          {article.diagram && <figure className="journal-diagram" aria-labelledby="journal-diagram-title">
            <figcaption id="journal-diagram-title"><strong>{article.diagram.title}</strong><span>{article.diagram.description}</span></figcaption>
            <ol aria-label={article.diagram.title}>
              {article.diagram.steps.map(step => <li key={step.label}><strong>{step.label}</strong><span>{step.detail}</span></li>)}
            </ol>
          </figure>}
          {article.sections.map(section => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph, index) => <p key={`${section.heading}-${index}`}>{paragraph}</p>)}
            </section>
          ))}

          <aside className="journal-disclosure"><h2>Source and editorial note</h2><p>{article.disclosure}</p>
            {article.sources.length > 0 && <ul>{article.sources.map(source => <li key={source.href}><a href={source.href} target={source.href.startsWith('http') ? '_blank' : undefined} rel={source.href.startsWith('http') ? 'noopener noreferrer' : undefined}>{source.label}</a></li>)}</ul>}
          </aside>

          <nav className="journal-feature-links" aria-label="Related Inner Orbit features">
            <h2>Continue exploring</h2>
            {article.links.map(link => <a key={link.href} href={link.href}>{link.label} <span aria-hidden="true">↗</span></a>)}
          </nav>
        </div>
      </article>
    </main>
    </>
  );
}
