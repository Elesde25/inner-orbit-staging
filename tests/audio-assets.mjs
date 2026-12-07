import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Audio asset inventory and provenance check (R-27 automated portion).
 *
 * Every runtime audio file must be named in SOUND-KIT.md. The legacy MP3 is
 * intentionally reported as UNKNOWN because its terms are unresolved; the
 * owner decision (remove / replace / license) is still open.
 */

const dir = 'public/assets/audio';
const kit = await readFile(join(dir, 'SOUND-KIT.md'), 'utf8');
const files = (await readdir(dir)).filter(name => /\.(wav|mp3|opus)$/i.test(name));
const opus = (await readdir(join(dir, 'opus')).catch(() => [])).filter(name => /\.opus$/i.test(name));

const documented = new Set([...kit.matchAll(/`([^`]+\.(?:wav|mp3|opus))`/g)].map(m => m[1]));
const legacy = 'inner-orbit-celestial.mp3';

console.log('file                                  documented  note');
const missing = [];
for (const name of files) {
  const known = documented.has(name);
  if (!known) missing.push(name);
  console.log(`${name.padEnd(37)} ${known ? 'yes' : 'NO '}       ${name === legacy ? 'legacy MP3 — terms unknown, owner decision open' : ''}`);
}

assert.ok(files.length > 0, 'no audio files found');
assert.ok(documented.has(legacy), 'SOUND-KIT.md must record the retained legacy MP3');
assert.equal(missing.length, 0, `undocumented audio files: ${missing.join(', ')}`);

// Gateway travel and arrival cues must match the audio files shipped by the Site.
const runtime = await readFile('public/threshold.js', 'utf8');
const cues = [...new Set([...runtime.matchAll(/audioSources\('assets\/audio\/([^']+\.wav)'\)/g)].map(match => match[1]))];
assert.ok(cues.length >= 8, 'expected at least eight runtime cues');
for (const cue of cues) {
  assert.ok(files.includes(cue), `runtime cue not shipped: ${cue}`);
  assert.ok(documented.has(cue), `runtime cue not documented: ${cue}`);
  const opusName = cue.replace(/\.wav$/, '.opus');
  assert.ok(opus.includes(opusName), `missing Opus fallback: ${opusName}`);
}
console.log(`\n${cues.length} runtime cues, each with WAV + Opus and a SOUND-KIT entry.`);

// The legacy MP3 must not be selected by runtime source.
const nativeControls = await readFile('components/NativeAudioControls.tsx', 'utf8');
assert.ok(!runtime.includes(legacy) && !nativeControls.includes(legacy), 'legacy MP3 is still referenced by the runtime player');
console.log('Legacy MP3 is not referenced by the runtime player.');

console.log('\nOWNER DECISION OPEN: remove / replace / license inner-orbit-celestial.mp3 (R-27).');
