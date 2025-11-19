#!/usr/bin/env node
// generate-blur-placeholders.js
// Reads images in /public/images/materials and writes a mapping of small blurred base64 URIs to lib/blur-data.json

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const srcDir = path.join(__dirname, '..', 'public', 'images', 'materials');
const outJson = path.join(__dirname, '..', 'lib', 'blur-data.json');

const supported = ['.jpg', '.jpeg', '.png', '.webp'];

async function toBlurData(filePath) {
  // Create a tiny, low-quality webp with a tiny resize that is fast to decode,
  // then return `data:image/webp;base64,...` ready for next/image placeholder="blur"
  const buffer = await sharp(filePath).resize(16, 12, { fit: 'cover' }).webp({ quality: 40 }).toBuffer();
  const b64 = buffer.toString('base64');
  const dataUrl = `data:image/webp;base64,${b64}`;
  return dataUrl;
}

async function main() {
  const files = fs.readdirSync(srcDir).filter(f => supported.includes(path.extname(f).toLowerCase()));
  const map = {};
  for (const file of files) {
    try {
      const full = path.join(srcDir, file);
      const urlPath = `/images/materials/${file}`;
      const dataUrl = await toBlurData(full);
      map[urlPath] = dataUrl;
      console.log('Added blur', urlPath)

    } catch (e) {
      console.error('Failed generating blur for', file, e.message || e)
    }
  }

  // make output dir if not exist
  const outdir = path.dirname(outJson);
  if (!fs.existsSync(outdir)) fs.mkdirSync(outdir, { recursive: true });

  fs.writeFileSync(outJson, JSON.stringify(map, null, 2), 'utf8');
  console.log('Wrote blur data to', outJson);
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
