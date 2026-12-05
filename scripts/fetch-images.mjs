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
    // Season 1 and Super Steph link to Photoshop print files. They fail here on purpose: Drive's preview of them
    // shows print layers, not the card art, so those cards say "Picture coming soon" until a real picture is linked.
    const out = await toWebp(url)
    writeFileSync(`${DIR}/${file}`, out)
    got++
    console.log(`saved ${file} (${Math.round(out.length / 1024)} KB)`)
  } catch (err) {
    failed.push(`${file}: ${err.message}`)
  }
}
console.log(`\n${got} downloaded, ${skipped} already there, ${failed.length} failed.`)
failed.forEach((f) => console.warn('failed:', f))
