// Run on the generated site so Markdown images and template images share the
// same delivery rules. Keep original files and social preview URLs intact.
import { existsSync, globSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { parse, serializeOuter } from 'parse5';
import sharp from 'sharp';

const root = resolve(process.argv[2] ?? '_site');
const images = new Map();

async function variants(source, file) {
  const image = sharp(file);
  const { format, width, height, autoOrient, pages } = await image.metadata();
  const result = { width: autoOrient?.width ?? width, height: autoOrient?.height ?? height };
  if (!['jpeg', 'png'].includes(format) || pages > 1) return result;

  const originalBytes = statSync(file).size;
  const largest = Math.min(result.width, 1920);
  const widths = [320, 640, 960, 1280].filter(w => w < largest * 0.9);
  const candidates = [];
  for (const w of [...widths, largest]) {
    const data = await image.clone().autoOrient().resize(w).webp({ quality: 82 }).toBuffer();
    if (data.length >= originalBytes) continue;
    const suffix = `.${w}.webp`;
    writeFileSync(file + suffix, data);
    candidates.push(`${source}${suffix} ${w}w`);
    if (w === largest) result.src = source + suffix;
  }
  if (!result.src) candidates.push(`${source} ${result.width}w`);
  if (candidates.length > 1) result.srcset = candidates.join(', ');
  return result;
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
    if (!images.has(src)) images.set(src, await variants(src, path));
    const { width, height, src: optimized, srcset } = images.get(src);
    if (!attrs.width && !attrs.height) Object.assign(attrs, { width, height });
    if (optimized) attrs.src = optimized;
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
