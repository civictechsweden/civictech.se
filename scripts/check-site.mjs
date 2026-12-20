// Check local paths and fragments without contacting third-party services.
import { globSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { parse } from 'parse5';

const root = process.argv[2] ?? 'public';
const origin = 'https://civictech.se';
const files = new Set(globSync('**/*', { cwd: root, withFileTypes: true })
  .filter(entry => entry.isFile())
  .map(entry => '/' + relative(resolve(root), join(entry.parentPath, entry.name)).replaceAll('\\', '/')));
const bases = new Map();
const anchors = new Map();
const links = [];
const failures = new Set();

// Catch missing language builds and redirects even when no other page links to them.
for (const path of [
  '/index.html', '/en/index.html', '/404.html', '/calendar/index.html',
  '/sitemaps.xml', '/sv/sitemaps.xml', '/en/sitemaps.xml', '/CNAME',
]) {
  if (!files.has(path)) failures.add('Missing ' + path);
}

function visit(node, page) {
  if (node.attrs) {
    const attrs = Object.fromEntries(node.attrs.map(a => [a.name, a.value]));
    if (node.tagName === 'base' && attrs.href && !bases.has(page)) {
      bases.set(page, new URL(attrs.href, origin + page));
      return;
    }
    if (attrs.id) anchors.get(page).add(attrs.id);
    if (node.tagName === 'img' && attrs.src?.startsWith('/') &&
        !(Number(attrs.width) > 0 && Number(attrs.height) > 0)) {
      failures.add(page + ' → missing image dimensions: ' + attrs.src);
    }
    if (attrs.property === 'og:image' || attrs.name === 'twitter:image') {
      if (!/^https?:\/\/.+\.(jpe?g|png|webp)(\?|$)/i.test(attrs.content)) {
        failures.add(page + ' → invalid social image: ' + attrs.content);
      } else {
        links.push([page, attrs.content]);
      }
    }
    if (node.tagName === 'a' && attrs.name) anchors.get(page).add(attrs.name);
    for (const key of ['href', 'src', 'poster']) {
      if (attrs[key]) links.push([page, attrs[key]]);
    }
    if (attrs.srcset && !attrs.srcset.startsWith('data:')) {
      for (const candidate of attrs.srcset.split(',')) {
        links.push([page, candidate.trim().split(/\s+/)[0]]);
      }
    }
  }
  node.childNodes?.forEach(child => visit(child, page));
}

for (const page of files) {
  if (page.endsWith('/manifest.json')) {
    const manifest = JSON.parse(readFileSync(join(root, page), 'utf8'));
    for (const icon of manifest.icons ?? []) links.push([page, icon.src]);
  }
  if (!page.endsWith('.html')) continue;
  anchors.set(page, new Set());
  visit(parse(readFileSync(join(root, page), 'utf8')), page);
}

for (const [page, href] of links) {
  const url = new URL(href, bases.get(page) ?? origin + page);
  if (url.hostname !== 'civictech.se') continue;
  let target = decodeURIComponent(url.pathname);
  if (target.endsWith('/')) target += 'index.html';
  else if (files.has(target + '/index.html')) target += '/index.html';
  else if (!files.has(target) && files.has(target + '.html')) target += '.html';
  const fragment = decodeURIComponent(url.hash.slice(1));
  if (!files.has(target) || (fragment && anchors.has(target) && !anchors.get(target).has(fragment))) {
    failures.add(page + ' → ' + href);
  }
}

console.log(`Checked ${anchors.size} pages. Found ${failures.size} broken references.`);
if (failures.size) {
  for (const failure of failures) console.error(failure);
  process.exitCode = 1;
}
