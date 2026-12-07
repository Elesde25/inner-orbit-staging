import assert from 'node:assert/strict';
import { extractSiteHeader } from '../lib/site-header.mjs';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const read = p => readFileSync(p, 'utf8');
const url = 'https://inner-orbit-source-review.eternity-ai-8474.chatgpt.site';
assert.match(extractSiteHeader(read('public/index.html')), /^<io-site-header data-pinned-top>/);
assert.match(read('lib/business-review-only.ts'), /!BUSINESS_PUBLIC_RELEASE/);
for (const path of ['app/garden-of-wonder/page.tsx', 'app/guides-profile-draft-preview/page.tsx', 'app/guides-featured-preview/page.tsx']) {
  assert.match(read(path), /BUSINESS_PUBLIC_RELEASE.*notFound\(\)/);
}
for (const path of ['public/index.html', 'public/observatory/index.html']) {
  const html = read(path);
  assert.ok(html.includes(url));
  assert.doesNotMatch(html, /href="[^"]*(?:garden-of-wonder|room=wonder|business-review)/i);
}
assert.ok(!existsSync('public/library-assets/images/wonder-pages'));
assert.ok(existsSync('archive/garden-assets/images/wonder-pages'));
const narration = 'public/library-assets/narration';
assert.ok(!existsSync(narration) || !readdirSync(narration).some(file => file.startsWith('wonder-')));
assert.doesNotMatch(read('public/library-integration.js'), /views\[['"]realm-alchemy['"]\]|a\[href="#realm-alchemy"\]/);
assert.match(read('public/realm-travel.js'), /location.hash='realm-'\+f.id/);
if (process.argv.includes('--built')) {
  const client = 'dist/client';
  const mediaPath = client + '/_next/static/media';
  const media = existsSync(mediaPath) ? readdirSync(mediaPath) : [];
  assert.ok(!media.some(file => /^(?:commons-frame-|commons-celestial-panorama\.|milestone-starlight-edition\.)/.test(file)));
  for (const file of readdirSync(client + '/_next/static/chunks').filter(file => file.endsWith('.js'))) {
    assert.doesNotMatch(read(client + '/_next/static/chunks/' + file), /Liam had a grand plan|Pip speaks up kindly about feeling squished|OWNER REVIEW START|wonder-bram-p01\.mp3/);
  }
}
console.log('PASS Business release exclusions, canonical origin, and Alchemy arrival routing.');
