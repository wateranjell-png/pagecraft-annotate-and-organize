import { mkdir, cp, copyFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
const require = createRequire(import.meta.url);
const out = 'desktop-public';
await mkdir(`${out}/ocr/core`, { recursive: true });
await mkdir(`${out}/ocr/lang`, { recursive: true });
await cp('public', out, { recursive: true });
await cp(path.dirname(require.resolve('pdfjs-dist/package.json')) + '/cmaps', `${out}/pdfjs/cmaps`, { recursive: true });
await cp(path.dirname(require.resolve('pdfjs-dist/package.json')) + '/standard_fonts', `${out}/pdfjs/standard_fonts`, { recursive: true });
await cp(path.dirname(require.resolve('pdfjs-dist/package.json')) + '/wasm', `${out}/pdfjs/wasm`, { recursive: true });
await copyFile(require.resolve('tesseract.js/dist/worker.min.js'), `${out}/ocr/worker.min.js`);
const core = path.dirname(require.resolve('tesseract.js-core/package.json'));
for (const name of ['tesseract-core-lstm', 'tesseract-core-simd-lstm', 'tesseract-core-relaxedsimd-lstm']) {
  for (const extension of ['wasm.js', 'wasm']) await copyFile(`${core}/${name}.${extension}`, `${out}/ocr/core/${name}.${extension}`);
}
// These public trained-data files are downloaded during packaging, never by an app user.
for (const lang of ['jpn', 'eng']) {
  const response = await fetch(`https://cdn.jsdelivr.net/npm/@tesseract.js-data/${lang}@1.0.0/4.0.0_best_int/${lang}.traineddata.gz`);
  if (!response.ok) throw new Error(`OCR data download failed: ${lang} (${response.status})`);
  await writeFile(`${out}/ocr/lang/${lang}.traineddata.gz`, Buffer.from(await response.arrayBuffer()));
}
await writeFile(`${out}/desktop-assets.json`, JSON.stringify({ languages: ['jpn', 'eng'], pdfjs: require('pdfjs-dist/package.json').version }));
console.log('Desktop assets ready (PDF resources + Japanese/English OCR).');