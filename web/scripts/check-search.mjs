// Verify the production search asset with the same engine used by the UI.
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

// The search engine Fumadocs uses, at the version it uses.
const { create, load, search } = createRequire(import.meta.resolve('fumadocs-core/search/server'))('zbsearch');

const exported = await readFile(new URL('../out/api/search', import.meta.url), 'utf8');
const index = create({ schema: { _: 'string' } });
load(index, JSON.parse(exported));
const results = (await search(index, { term: 'installation' })).hits.map((hit) => hit.document);
assert.ok(results.length > 0, 'exported search index returned no installation results');
assert.ok(results.some((result) => /^\/docs(?:[\/#?]|$)/.test(result.url)), 'missing documentation links');
console.log(`Static search verified: ${results.length} installation results`);
// The UI must request the index under the site's basePath, not at the domain root.
const chunks = new URL('../out/_next/static/chunks/', import.meta.url);
const files = (await readdir(chunks, { recursive: true })).filter((f) => f.endsWith('.js'));
const prefixed = await Promise.all(files.map(async (f) => (await readFile(new URL(f, chunks), 'utf8')).includes('/reckon/api/search')));
assert.ok(prefixed.some(Boolean), 'the search client does not request /reckon/api/search');
console.log('Search client uses the basePath endpoint');
// Agent-facing Markdown is read outside the site, so it must not use root-relative links.
const llmsFull = await readFile(new URL('../out/llms-full.txt', import.meta.url), 'utf8');
assert.ok(!llmsFull.includes('](/'), 'llms-full.txt contains root-relative links');
console.log('llms-full.txt links are absolute');
