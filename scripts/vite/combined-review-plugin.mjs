import { readFile, readdir } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { extractSiteHeader } from '../../lib/site-header.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const commonsFile = 'io-commons-forum.html';
const gatedInlineFiles = new Set(['io-002-033-collectible-avatar-picker.html', 'io-milestone-share-cards.html']);
const ownerPath = '/preview/commons-owner-review';
const ownerArea = /<!-- OWNER REVIEW START -->[\s\S]*?<!-- OWNER REVIEW END -->/;
const marker = '<script src="io-commons-forum-demo.js"></script>';
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css; charset=utf-8' };

export function combinedReview() {
  return {
    name: 'inner-orbit-combined-local-review',
    apply: 'serve',
    async configureServer(server) {
      if (process.env.IO_COMBINED_REVIEW !== '1') return;
      const site = await readFile(resolve(root, 'public/index.html'), 'utf8');
      const siteFooter = site.match(/<footer class="footer site-footer">[\s\S]*?<\/footer>/)?.[0];
      if (!siteFooter) throw new Error('Inner Orbit navigation footer is missing');
      const footer = siteFooter.replace('class="footer site-footer"', 'class="review-footer"')
        .replace(/href="#/g, 'href="/#')
        .replace(/<details class="site-footer-more">[\s\S]*?<\/details>/, '')
        .replace('</nav>', '<a href="/preview/io-commons-forum.html">Commons</a> <a href="/review/">Review hub</a></nav>');
      const header = extractSiteHeader(site);
      const withFooter = html => html.replace(/<body([^>]*)>/i, (_, attributes) => '<body' + attributes + '>' + header).replace('</head>', '<link rel="stylesheet" href="/preview/review-navigation.css"><link rel="stylesheet" href="/site-header.css"><script defer src="/site-header.js"></script></head>')
        .replace('</body>', footer + '</body>');
      const review = (await readFile(resolve(root, 'review/index.html'), 'utf8'))
        .replace(/<div class="notice"><strong>Local-only review launcher\.[\s\S]*?<\/div>/,
          '<div class="notice"><strong>Combined local preview</strong><p><a href="/">Open Inner Orbit</a> · <a href="/observatory/">Birth chart</a> · <a href="/#unity">Threads of Unity</a> · <a href="/journal">Celestial Journal</a></p></div>')
        .replaceAll('http://127.0.0.1:5173/guides-', '/guides-')
        .replace('Served by the loopback-only static server on port 4170. Synthetic examples; no real users, sponsors, uploads, or publishing.', 'Demo content only: no real users, sponsors, or payments.')
        .replace('Requires the app dev server at 127.0.0.1:5173. The routes hide in production builds and use synthetic draft content.', 'Guide drafts and placement demos use fictional examples.')
        .replace('<a href="../docs/APPROVALS_NEEDED.md">approval list</a>', 'approval list')
        .replace('Open Commons preview</a>', 'Open Commons preview</a> · <a href="' + ownerPath + '">Owner tools</a>');
      const files = new Set((await readdir(resolve(root, 'preview'), { withFileTypes: true }))
        .filter(entry => entry.isFile() && types[extname(entry.name)]).map(entry => entry.name));
      server.middlewares.use(async (req, res, next) => {
        const path = new URL(req.url ?? '/', 'http://localhost').pathname;
        const isHub = ['/review','/review/','/review/index.html'].includes(path);
        if (!isHub && !path.startsWith('/preview/')) return next();
        const loopback = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
        const localHost = ['127.0.0.1', 'localhost', '[::1]'].includes((req.headers.host ?? '').replace(/:\d+$/, '').toLowerCase());
        if (!loopback || !localHost) { res.writeHead(403).end(); return; }
        if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
        const owner = path === ownerPath;
        const file = owner ? commonsFile : path.slice('/preview/'.length);
        if (!isHub && !files.has(file)) { res.writeHead(404).end(); return; }
        try {
          let payload = isHub ? review : await readFile(resolve(root, 'preview', file));
          if (isHub || extname(file) === '.html') {
            let html = payload.toString('utf8');
            if (file === commonsFile) {
              if (!html.includes(marker)) throw new Error('Commons preview bootstrap marker is missing');
              if (!owner) html = html.replace(ownerArea, '');
              const ownerFlag = owner ? 'window.__IO_COMMONS_OWNER_REVIEW__ = true;' : '';
              html = html.replace(marker, '<script>window.__IO_NONPRODUCTION_PREVIEW__ = true;' + ownerFlag + '</script>' + marker);
            } else if (gatedInlineFiles.has(file)) {
              if (!html.includes('<script>')) throw new Error('Inline preview bootstrap marker is missing');
              html = html.replace('<script>', '<script>window.__IO_NONPRODUCTION_PREVIEW__ = true;</script><script>');
            }
            payload = withFooter(html);
          }
          res.writeHead(200, { 'Content-Type': isHub ? types['.html'] : types[extname(file)], 'Cache-Control': 'no-store', 'X-Inner-Orbit-Review': 'local', 'X-Content-Type-Options': 'nosniff' });
          res.end(req.method === 'HEAD' ? undefined : payload);
        } catch { res.writeHead(500).end(); }
      });
    },
  };
}
