// The static site's header is also the template for native and standalone routes.
export function extractSiteHeader(page) {
  const header = page.match(/<io-site-header\b[^>]*>[\s\S]*?<\/io-site-header>/)?.[0];
  if (!header) throw new Error('Shared Inner Orbit header is missing');
  return header.replaceAll('href="#', 'href="/#');
}
