import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const page = await readFile(new URL('../app/guides-profile-draft-preview/page.tsx', import.meta.url), 'utf8');
const editor = await readFile(new URL('../app/guides-profile-draft-preview/preview.tsx', import.meta.url), 'utf8');
assert.match(page, /NODE_ENV === 'production'[\s\S]*notFound\(\)/, 'development preview is unavailable in production');
assert.match(editor, /localStorage\.setItem\(KEY/, 'save uses browser-local draft storage');
assert.match(editor, /localStorage\.getItem\(KEY/, 'saved draft can be reloaded');
assert.match(editor, /bio\.length < 20 \|\| bio\.length > 1200/, 'bio validation has clear bounds');
assert.ok(editor.includes("!/^\\d+(?:\\.\\d{1,2})?$/.test(item.price)"), 'price input is constrained to decimal amounts');
assert.match(editor, /choices = \[/, 'photo control offers local placeholder choices');
assert.doesNotMatch(editor, /fetch\(|XMLHttpRequest|FormData/, 'no upload or remote request path');
assert.doesNotMatch(editor, />Publish[^<]*<\/button>/, 'no usable or misleading publishing control');
assert.match(editor, /Private draft/, 'the visitor can see that the draft is private');
assert.match(editor, /Could not save in this browser/, 'storage failures are clear');
console.log('PASS IO-034 private guide draft preview and privacy assertions');
