// Add dimensions and responsive sources to template and Markdown images.
// Smaller WebPs live next to their full-size image, e.g. hero.640.webp.
import { existsSync, globSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { parse, serializeOuter } from 'parse5';
import { imageSize } from 'image-size';

const root = resolve(process.argv[2] ?? '_site');
const images = new Map();

function imageInfo(source, file) {
  const { width, height } = imageSize(readFileSync(file));
  const candidates = [];
  if (source.endsWith('.webp')) {
    for (const w of [320, 640, 960]) {
      const suffix = '.' + w + '.webp';
      if (w < width && existsSync(file.replace(/\.webp$/, suffix))) {
        candidates.push(source.replace(/\.webp$/, suffix) + ' ' + w + 'w');
      }
    }
  }
  if (candidates.length) candidates.push(source + ' ' + width + 'w');
  return { width, height, srcset: candidates.join(', ') };
}

function* imageElements(node) {
  if (node.tagName === 'img') yield node;
  for (const child of node.childNodes ?? []) yield* imageElements(child);
}

for (const page of globSync('**/*.html', { cwd: root })) {
  const file = resolve(root, page);
  const html = readFileSync(file, 'utf8');
  const document = parse(html, { sourceCodeLocationInfo: true });
  let output = '';
  let offset = 0;
  for (const img of imageElements(document)) {
    const attrs = Object.fromEntries(img.attrs.map(a => [a.name, a.value]));
    const src = attrs.src;
    if (!src?.match(/^\/(uploads|assets\/images)\/.*\.(jpe?g|png|svg|webp)$/i) || attrs.srcset) continue;

    const path = resolve(root, '.' + decodeURIComponent(src));
    if (!path.startsWith(root + sep) || !existsSync(path)) continue;
    if (!images.has(src)) images.set(src, imageInfo(src, path));
    const { width, height, srcset } = images.get(src);
    if (!attrs.width && !attrs.height) Object.assign(attrs, { width, height });
    if (srcset) {
      attrs.srcset = srcset;
      attrs.sizes ??= attrs.loading === 'lazy' ? 'auto, 100vw' : '100vw';
    }

    // Rewrite just the img tag, leaving scripts and the rest of the HTML untouched.
    const { startOffset, endOffset } = img.sourceCodeLocation;
    img.attrs = Object.entries(attrs).map(([name, value]) => ({ name, value: String(value) }));
    output += html.slice(offset, startOffset) + serializeOuter(img);
    offset = endOffset;
  }
  if (offset) writeFileSync(file, output + html.slice(offset));
}
console.log('Processed ' + images.size + ' local images.');
