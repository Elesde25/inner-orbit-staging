import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extractSiteHeader } from '../lib/site-header.mjs';

const header = extractSiteHeader(readFileSync('public/index.html', 'utf8'));
const chart = readFileSync('observatory/dist/index.html', 'utf8')
  .replace('</head>', '<link rel="stylesheet" href="/site-header.css?v=45"><script defer src="/site-header.js?v=profile-settings-1"></script></head>')
  .replace('<body>', '<body class="io-chart-page">' + header);
mkdirSync('public/observatory', { recursive: true });
writeFileSync('public/observatory/index.html', chart);
