// Runs after `expo export --platform web`. See design.md "Hosting and deployment".
// 1. Copy the not-found page to 404.html (Cloudflare not_found_handling: "404-page").
// 2. Delete pages that must not ship: Expo's _sitemap and dynamic-route placeholders like [id].html.
// 3. Fail if any page has an inline script other than Expo's fixed hydrate flag, whose hash is in the CSP.
// 4. Fail if dist/_headers is missing or its CSP does not list that script's SHA-256 hash (task 10.2).
// 5. Fail if a page has no <title>, or the home or share page lacks a description and Open Graph tags
//    (openspec/changes/production-ready-site, spec site-presentation "Page metadata").
import { copyFileSync, existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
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
console.log(
  'postexport: ok (404.html written, sitemap and placeholders removed, inline scripts, CSP hash and page titles checked)'
);
