// Downloads card pictures listed in data/images.json (written by scripts/import-checklist.mjs) into
// apps/web/public/cards/ as .webp, skipping any already there. Season pictures come from the Google Drive files the
// checklist links to; promo, chase and auto pictures come from each card's imageUrl.
//
//   npm run images      (downloads, then re-runs the import so cards.json points at the new files)
//
// The GitHub Action "Fetch card pictures" runs this and commits the results.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'

const DIR = 'apps/web/public/cards'
const list = JSON.parse(readFileSync('data/images.json', 'utf8'))
mkdirSync(DIR, { recursive: true })

async function toWebp(url) {
  const res = await fetch(url, { redirect: 'follow' })
  const type = res.headers.get('content-type') ?? ''
  if (!res.ok || !type.startsWith('image/')) throw new Error(`${res.status} ${type}`)
  const buf = Buffer.from(await res.arrayBuffer())
  // Cards are shown at up to ~600px wide; 1000px keeps them sharp on retina screens.
  return sharp(buf).rotate().resize({ width: 1000, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer()
}

let got = 0, skipped = 0
const failed = []
for (const { file, url } of list) {
  if (existsSync(`${DIR}/${file}`)) { skipped++; continue }
  try {
    let out
    try {
      out = await toWebp(url)
    } catch (err) {
      // Some checklist pictures are Photoshop files, which sharp can't read. Drive renders a preview of those.
      const driveId = /drive\.google\.com\/.*[?&]id=([\w-]+)/.exec(url)?.[1]
      if (!driveId) throw err
      out = await toWebp(`https://drive.google.com/thumbnail?id=${driveId}&sz=w1000`)
    }
    writeFileSync(`${DIR}/${file}`, out)
    got++
    console.log(`saved ${file} (${Math.round(out.length / 1024)} KB)`)
  } catch (err) {
    failed.push(`${file}: ${err.message}`)
  }
}
console.log(`\n${got} downloaded, ${skipped} already there, ${failed.length} failed.`)
failed.forEach((f) => console.warn('failed:', f))
