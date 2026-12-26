// Runs after `expo export --platform web`. See design.md "Hosting and deployment".
// 1. Copy the not-found page to 404.html (Cloudflare not_found_handling: "404-page").
// 2. Delete pages that must not ship: Expo's _sitemap and dynamic-route placeholders like [id].html.
// 3. Fail if any page has an inline script other than Expo's fixed hydrate flag, whose hash is in the CSP.
// 4. Fail if dist/_headers is missing or its CSP does not list that script's SHA-256 hash (task 10.2).
// 5. Fail if a page has no <title>, or the home or share page lacks a description and Open Graph tags
//    (openspec/changes/production-ready-site, spec site-presentation "Page metadata").
// 6. Fail if lesson text reaches the JavaScript every page loads, if a written session page does not
//    load its own content chunk, or if the shared JavaScript or any page goes over its size budget
//    (openspec/changes/scale-foundations, D29 and D30).
import { copyFileSync, existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Buffer } from 'node:buffer';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

const DIST = 'dist';
const ALLOWED_INLINE = 'globalThis.__EXPO_ROUTER_HYDRATE__=true;';

function htmlFiles(dir) {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

if (!existsSync(join(DIST, '+not-found.html'))) {
  console.error('postexport: dist/+not-found.html is missing');
  process.exit(1);
}
copyFileSync(join(DIST, '+not-found.html'), join(DIST, '404.html'));

for (const file of htmlFiles(DIST)) {
  const name = file.split('/').pop();
  if (name === '_sitemap.html' || /^\[.*\]\.html$/.test(name)) rmSync(file);
}

const problems = [];
for (const file of htmlFiles(DIST)) {
  const html = readFileSync(file, 'utf8');
  for (const match of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
    if (match[1] !== ALLOWED_INLINE)
      problems.push(`${file}: unexpected inline script "${match[1].slice(0, 60)}"`);
  }
}
if (problems.length) {
  console.error('postexport: inline scripts not covered by the CSP hash:\n' + problems.join('\n'));
  process.exit(1);
}

const metaProblems = [];
for (const file of htmlFiles(DIST)) {
  const html = readFileSync(file, 'utf8');
  const title = html.match(/<title[^>]*>([^<]*)<\/title>/);
  if (!title || !title[1].trim()) metaProblems.push(`${file}: no <title>`);
}
for (const file of [join(DIST, 'index.html'), join(DIST, 'start', 'track-1', 'index.html')]) {
  const html = existsSync(file) ? readFileSync(file, 'utf8') : '';
  for (const tag of [
    'name="description"',
    'property="og:title"',
    'property="og:description"',
    'property="og:image"',
  ])
    if (!html.includes(tag)) metaProblems.push(`${file}: missing ${tag}`);
}
if (metaProblems.length) {
  console.error('postexport: page metadata problems:\n' + metaProblems.join('\n'));
  process.exit(1);
}

const headersPath = join(DIST, '_headers');
const hash = `'sha256-${createHash('sha256').update(ALLOWED_INLINE).digest('base64')}'`;
if (!existsSync(headersPath)) {
  console.error(
    'postexport: dist/_headers is missing (public/_headers should be copied by the export)'
  );
  process.exit(1);
}
const csp = readFileSync(headersPath, 'utf8').match(/Content-Security-Policy:([^\n]*)/);
if (!csp || !csp[1].includes(hash) || /script-src[^;]*'unsafe-inline'/.test(csp[1])) {
  console.error(
    `postexport: the CSP in dist/_headers must list ${hash} in script-src and must not allow inline scripts`
  );
  process.exit(1);
}
// Budgets (D30). Shared JS = scripts every page loads, gzip -9. Raise a budget only on purpose.
const SHARED_GZ_BUDGET = 360_000;
const PAGE_HTML_BUDGET = 80_000;
// Challenge IDs ("ch-s03-...") appear only in lesson content, so they mark where lesson text ships.
const LESSON_MARK = /ch-s(\d{2})-[a-z]/g;

const scriptsOf = html => [...new Set(html.match(/\/_expo\/static\/js\/web\/[^"]+\.js/g) ?? [])];
const pages = htmlFiles(DIST).map(file => ({ file, html: readFileSync(file, 'utf8') }));
// "Shared" = loaded by every real page; the two not-found pages load less and would hide a shared chunk.
const realPages = pages.filter(({ file }) => !/(^|\/)(404|\+not-found)\.html$/.test(file));
const scriptSets = realPages.map(page => new Set(scriptsOf(page.html)));
const shared = [...scriptSets[0]].filter(src => scriptSets.every(set => set.has(src)));
const read = src => readFileSync(join(DIST, src), 'utf8');

const budgetProblems = [];
let sharedGz = 0;
for (const src of shared) {
  const code = read(src);
  sharedGz += gzipSync(code, { level: 9 }).length;
  const marks = [...new Set([...code.matchAll(LESSON_MARK)].map(m => m[0]))];
  if (marks.length)
    budgetProblems.push(`${src}: shared by every page but holds lesson text (${marks.join(', ')})`);
  // The mistake library (explanations and sources) belongs to the Field Guide page only (D34).
  if (code.includes('sourceNote'))
    budgetProblems.push(`${src}: shared by every page but holds the mistake library (sourceNote)`);
}
if (sharedGz > SHARED_GZ_BUDGET)
  budgetProblems.push(
    `shared JavaScript is ${sharedGz} bytes gzipped, over the ${SHARED_GZ_BUDGET} budget`
  );
for (const { file, html } of pages) {
  const bytes = Buffer.byteLength(html);
  if (bytes > PAGE_HTML_BUDGET)
    budgetProblems.push(`${file}: ${bytes} bytes, over the ${PAGE_HTML_BUDGET} page budget`);
}
// Written sessions = their route files (D29), not a guess from chunk names.
const SESSION_ROUTES = join('src', 'app', 'track', '1', 'session');
const written = readdirSync(SESSION_ROUTES)
  .map(name => name.match(/^(s(\d{2})-[a-z0-9-]+)\.tsx$/))
  .filter(Boolean);
if (!written.length) budgetProblems.push(`no session route files found in ${SESSION_ROUTES}`);
for (const [, id, number] of written) {
  const file = join(DIST, 'track', '1', 'session', `${id}.html`);
  if (!existsSync(file)) {
    budgetProblems.push(`${file}: missing for written session ${id}`);
    continue;
  }
  const own = scriptsOf(readFileSync(file, 'utf8')).filter(src => !shared.includes(src));
  if (!own.some(src => read(src).includes(`ch-s${number}-`)))
    budgetProblems.push(`${file}: no chunk of its own holds its lesson text (ch-s${number}-)`);
}
if (budgetProblems.length) {
  console.error('postexport: bundle problems:\n' + budgetProblems.join('\n'));
  process.exit(1);
}

console.log(
  `postexport: ok (404.html written, sitemap and placeholders removed, inline scripts, CSP hash, page titles and bundle budgets checked; shared JS ${sharedGz} bytes gzipped)`
);
