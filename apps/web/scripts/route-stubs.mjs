// After the build, writes a copy of index.html for every card and for /sets, so a link straight to one of them
// loads with a 200 status (GitHub Pages otherwise answers 404 and falls back to 404.html), and so link previews in
// chat apps and social posts show the card's name, details and picture.
//
// SITE_URL (for example https://joemunnshk.github.io/CanvasMarketing/) makes preview pictures absolute links;
// without it the previews have no picture.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const dist = 'dist'
const html = readFileSync(`${dist}/index.html`, 'utf8')
const cards = JSON.parse(readFileSync('src/data/cards.json', 'utf8'))
const site = process.env.SITE_URL ? process.env.SITE_URL.replace(/\/?$/, '/') : ''
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function page(title, description, image) {
  const tags = [
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta name="twitter:card" content="${image && site ? 'summary_large_image' : 'summary'}" />`,
    image && site ? `<meta property="og:image" content="${esc(site + 'cards/' + image)}" />` : '',
  ].filter(Boolean)
  return html
    .replace(/<title>.*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"/, `<meta name="description" content="${esc(description)}"`)
    .replace('</head>', `  ${tags.join('\n    ')}\n  </head>`)
}

function write(path, body) {
  mkdirSync(`${dist}/${path}`, { recursive: true })
  writeFileSync(`${dist}/${path}/index.html`, body)
}

write('sets', page('Sets · TBC Index', 'Every Steph Curry To Be Continued season, chase, autograph and promo.'))
for (const c of cards) {
  const runs = c.parallels.filter((p) => p.printRun).length
  const when = c.date
    ? new Date(c.date + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : ''
  const desc = [c.cardNo, c.subjects.join(' & '), when, runs ? `${runs} parallels` : ''].filter(Boolean).join(' · ')
  write(`cards/${c.id}`, page(`${c.name} · TBC Index`, `Steph Curry To Be Continued card: ${desc}.`, c.image))
}
console.log(`Wrote route pages for ${cards.length} cards and /sets.`)
