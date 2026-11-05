// Converts project images into web-ready webp files.
// Usage: npm run media -- <source-folder>   (one sub-folder per project slug)
// Output: media/projects/<slug>/<name>.webp  (max 1800px wide)
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
const SRC = process.argv[2];
if (!SRC) { console.error('Usage: npm run media -- <source-folder>'); process.exit(1); }
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
for (const d of (await fs.readdir(SRC, { withFileTypes: true })).filter(d => d.isDirectory())) {
  const out = path.join(ROOT, 'media/projects', d.name);
  await fs.mkdir(out, { recursive: true });
  for (const f of (await fs.readdir(path.join(SRC, d.name))).filter(f => /\.(png|jpe?g|webp|gif)$/i.test(f)).sort()) {
    const dest = path.join(out, path.parse(f).name + '.webp');
    const im = sharp(path.join(SRC, d.name, f), { animated: false }).rotate();
    const { width, height } = await im.metadata();
    await im.resize({ width: Math.min(1800, width), withoutEnlargement: true }).webp({ quality: 80 }).toFile(dest);
    console.log(d.name, f, `${width}x${height}`);
  }
}
