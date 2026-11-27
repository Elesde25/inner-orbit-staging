# IO-027 — Celestial Journal

Status: local editorial destination and crawl files implemented; content review, public-domain configuration, Search Console ownership, and analytics setup remain open.

## Requirements baseline

The master tracker requires a Celestial editorial destination, addressable and indexable articles, categories for comparisons, learning, and product news, readable HTML and metadata, sitemap and internal links, Search Console and analytics, an elegant template, links to working features, and author/date/source disclosures. Acceptance requires search engines to discover useful original articles.

## Implemented checkpoint — November 26, 2026

- Added `/journal` with Learning, Comparisons, and Product notes categories. Three practical drafts and one app-comparison draft now bring the Journal to seven individually addressable articles.
- Added server-rendered article headings, summaries, dates, category labels, source/editorial disclosures, Open Graph metadata, and canonical URLs when `NEXT_PUBLIC_SITE_URL` is configured.
- Added a dynamic `sitemap.xml` for the homepage, eligible Journal index, and eligible published articles. Added `robots.txt` with the sitemap URL and exclusions for API, moderation, and private profile routes.
- The publication gate now keeps drafts out of the sitemap and adds `noindex` until a published date, named human author, and current review record exist. The sitemap lists only articles that meet that gate.
- Added internal links from the native footer, homepage navigation, homepage footer, and static-preview routing to the journal.
- Added an optional Google Search Console meta verification value through `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`. No site property is verified until its owner provides the exact verification value and validates the public domain.
- Added an optional Cloudflare Web Analytics beacon through `NEXT_PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN`. It remains off unless configured. Cloudflare documents Web Analytics as free and says it does not collect or use visitor personal data: [product overview](https://developers.cloudflare.com/web-analytics/about/). Setup still requires an account and site beacon: [setup guide](https://developers.cloudflare.com/web-analytics/get-started/).
- The three article drafts discuss reflective chart use, a qualified wu-wei/Stoic comparison, and source/companion/reflection layers. Every draft identifies its individual human byline and qualified review as pending.

## Editorial sources

- Comparison article cites the James Legge Tao Te Ching edition, the 2025 Stanford Encyclopedia of Philosophy entry on Daoism, Oxford Academic’s Edward Slingerland monograph, the Stanford Encyclopedia entry on Epictetus, and the George Long Epictetus edition.
- Product and learning notes describe Inner Orbit’s current prototype and disclose that scope. They do not claim clinical, predictive, or specialist authority.
- No external or paid publication is cleared. Draft dates are not publication dates.

## Remaining checkpoint

Set and verify the canonical public domain; provide a Search Console verification value; create the Cloudflare Web Analytics site and provide its beacon; name human authors and reviewers; and approve article scope and release terms. These inputs remain in [the approval list](APPROVALS_NEEDED.md). Analytics stays disabled without its token. Keep IO-027 unchecked until search discovery, editorial review, and all tracker acceptance items are demonstrated on the public site.

## Verification — November 26, 2026

- Fixed the article page stylesheet import to resolve the shared `app/journal/journal.css` file.
- `npm run build` — passed. Vite reports the existing large client chunk and route-classification notices.
- Local HTTP checks returned 200 for `/alchemy`, `/journal`, one article route, `/sitemap.xml`, and `/robots.txt`.
- Journal index exposes Learning, Comparisons, and Product notes. All seven current drafts are noindex and excluded from the sitemap until publication requirements pass; only the homepage is presently listed.
- `git diff --check` and `git diff --cached --check` — passed.
- No public domain, Search Console property, or analytics data changed. No push or deployment occurred.
