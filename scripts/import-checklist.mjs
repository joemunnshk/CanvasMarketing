// Builds apps/web/src/data/cards.json and sets.json from the checklist in data/raw.
//
//   node scripts/import-checklist.mjs
//
// Official cards (Seasons 1 and 2) are rebuilt from data/raw/TBC_Season_Checklists.csv every run, with the fixes and
// flags in data/corrections.json applied on top. Cards with "source": "manual" (promos, chases, autos) are kept exactly
// as they are. Card pictures are used only once they exist in apps/web/public/cards/ (see scripts/fetch-images.mjs).
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const RAW = 'data/raw/TBC_Season_Checklists.csv'
const LINKS = 'data/raw/image-links.tsv'
const CARDS = 'apps/web/src/data/cards.json'
const SETS = 'apps/web/src/data/sets.json'
const IMAGES = 'data/images.json'
const CARD_DIR = 'apps/web/public/cards'
const SHEET_URL = 'https://docs.google.com/spreadsheets/d/16iw9_1YcTxMkttMkHeM8edXCZ3NJLze0cqS6Q2g2-Ts/edit'

const corrections = JSON.parse(readFileSync('data/corrections.json', 'utf8'))

function parseCsv(text) {
  const rows = []
  let row = [], cell = '', q = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++ }
      else if (ch === '"') q = false
      else cell += ch
    } else if (ch === '"') q = true
    else if (ch === ',') { row.push(cell); cell = '' }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = '' }
    else if (ch !== '\r') cell += ch
  }
  if (cell || row.length) { row.push(cell); rows.push(row) }
  return rows
}

const slug = (s) => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

function isoDate(mdy) {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(mdy.trim())
  return m ? `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}` : null
}

const raw = readFileSync(RAW, 'utf8')
const [s2Text, s1Text] = raw.split('## Sheet name: Season 1')
const seasons = [
  { code: 'S1', text: s1Text },
  { code: 'S2', text: s2Text.replace('## Sheet name: Season 2', '') },
]

const links = new Map(
  readFileSync(LINKS, 'utf8').trim().split('\n').slice(1).map((l) => {
    const [season, card, id] = l.split('\t')
    return [`${season.toUpperCase()}|${card}`, id]
  }),
)

const official = []
const imageManifest = []
const warnings = []

for (const { code, text } of seasons) {
  const rows = parseCsv(text)
  const header = rows.find((r) => r.includes('Deep Season'))
  const caps = rows.find((r) => r.length > 3 && r[3]?.startsWith('/'))
  const capCols = caps.map((v, i) => [v, i]).filter(([v, i]) => i >= 3 && v.startsWith('/'))
  const renames = corrections.parallelNames?.[code] ?? {}
  const parallels = capCols.map(([cap, i]) => {
    let name = header[i]?.trim()
    if (!name || name === 'Total') {
      const u = corrections.unnamedParallels?.[code]
      name = u ? u.label : `Unnamed column ${i + 1}`
    }
    if (renames[name]) name = renames[name].to
    return { name, cap: Number(cap.slice(1)), col: i }
  })

  let n = 0
  for (const r of rows) {
    if (!r[1]?.startsWith('Stephen Curry')) continue
    n++
    const name = r[2].trim()
    const id = `${code.toLowerCase()}-${String(n).padStart(2, '0')}-${slug(name)}`
    const fix = corrections.cardFixes?.[name]
    const applies = fix && (!fix.season || fix.season === code)
    const date = applies && 'date' in fix ? fix.date : isoDate(r[0])
    const totalCol = parallels.at(-1).col + 1
    const checklistTotal = Number((r[totalCol] ?? '').replace(/[^0-9]/g, '')) || null

    const cardParallels = parallels.map((p) => {
      const v = (r[p.col] ?? '').trim()
      return { name: p.name, printRun: v === '' ? null : Number(v), headerPrintRun: p.cap }
    })
    const flags = []
    if (corrections.cardFlags?.[`${code}|${name}`]) flags.push(corrections.cardFlags[`${code}|${name}`])
    if (applies) flags.push(fix.reason)

    const driveId = links.get(`${code}|${name}`)
    const file = `${id}.webp`
    if (driveId) imageManifest.push({ file, url: `https://drive.google.com/uc?export=download&id=${driveId}` })
    else warnings.push(`no picture link for ${code} ${name}`)

    official.push({
      id,
      cardNo: `${code}-${String(n).padStart(2, '0')}`,
      set: code,
      name,
      subjects: r[1].split('&').map((s) => s.trim()),
      date,
      category: 'base',
      parallels: cardParallels,
      checklistTotal,
      image: existsSync(`${CARD_DIR}/${file}`) ? file : '',
      source: 'official',
      flags,
      notes: '',
      sources: [{ label: 'TBC Season Checklists (Google Sheet)', url: SHEET_URL }],
    })
  }
}

// Keep hand-entered cards, and their pictures once downloaded.
const existing = existsSync(CARDS) ? JSON.parse(readFileSync(CARDS, 'utf8')) : []
const manual = existing.filter((c) => c.source === 'manual').map((c) => {
  if (!c.image && c.imageUrl) {
    const file = `${c.id}.webp`
    imageManifest.push({ file, url: c.imageUrl })
    if (existsSync(`${CARD_DIR}/${file}`)) return { ...c, image: file }
  }
  return c
})

const sets = [
  {
    code: 'S1',
    name: 'To Be Continued · Season 1',
    category: 'base',
    releaseDate: official.filter((c) => c.set === 'S1').map((c) => c.date).filter(Boolean).sort()[0] ?? '',
    note: corrections.seasonFlags?.BOTH,
  },
  {
    code: 'S2',
    name: 'To Be Continued · Season 2',
    category: 'base',
    releaseDate: official.filter((c) => c.set === 'S2').map((c) => c.date).filter(Boolean).sort()[0] ?? '',
    note: [corrections.seasonFlags?.S2, corrections.seasonFlags?.BOTH].filter(Boolean).join(' '),
  },
]

writeFileSync(CARDS, JSON.stringify([...official, ...manual], null, 2) + '\n')
writeFileSync(SETS, JSON.stringify(sets, null, 2) + '\n')
writeFileSync(IMAGES, JSON.stringify(imageManifest, null, 2) + '\n')

const withImage = [...official, ...manual].filter((c) => c.image).length
console.log(`Imported ${official.length} official cards (${official.filter((c) => c.set === 'S1').length} S1, ${official.filter((c) => c.set === 'S2').length} S2), kept ${manual.length} manual cards. ${withImage} have pictures.`)
warnings.forEach((w) => console.warn('warning:', w))
