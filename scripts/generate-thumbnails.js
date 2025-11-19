#!/usr/bin/env node
// Small script to generate thumbnails for the /public/images/materials folder
// Usage: node scripts/generate-thumbnails.js

const fs = require('fs')
const path = require('path')
const sharp = require('sharp')

const srcDir = path.join(__dirname, '..', 'public', 'images', 'materials')
const destDir = path.join(srcDir, 'thumbs')

if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true })

async function genThumb(file) {
  try {
    const input = path.join(srcDir, file)
    const name = path.parse(file).name
    const out = path.join(destDir, `${name}-thumb.webp`)
    await sharp(input).resize(160, 120, { fit: 'cover' }).webp({ quality: 70 }).toFile(out)
    console.log('Generated', out)
  } catch (e) {
    console.error('Error resizing', file, e.message)
  }
}

async function main() {
  const files = fs.readdirSync(srcDir).filter((f) => f.match(/\.(png|jpg|jpeg)$/i) && !f.includes('thumb'))
  for (const file of files) await genThumb(file)
}

main()

