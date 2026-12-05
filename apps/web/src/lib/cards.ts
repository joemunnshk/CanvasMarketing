import rawCards from '../data/cards.json'
import rawSets from '../data/sets.json'
// Hand-made groupings for promos, chases and autos. `npm run import` never touches them.
import rawManualSets from '../data/sets.manual.json'

export interface Source {
  label: string
  url: string
}

export interface Parallel {
  name: string
  /** Prints made. 0 = the checklist says none were made; null = the checklist leaves it blank. */
  printRun: number | null
  /** The print run in the checklist's header row, for spotting cards that differ from it. */
  headerPrintRun: number | null
}

export type Category = 'base' | 'chase' | 'auto' | 'promo'

export interface Card {
  /** URL slug, e.g. "s2-01-36-foot-dagger". */
  id: string
  /** Position in its season, e.g. "S2-01". Empty for promos, chases and autos. */
  cardNo: string
  /** Set code: S1, S2, or a hand-made grouping in sets.manual.json. */
  set: string
  name: string
  subjects: string[]
  /** ISO date of the moment the card marks, or null if unknown. */
  date: string | null
  category: Category
  parallels: Parallel[]
  /** "Total Printed" as the checklist states it. */
  checklistTotal: number | null
  /** Filename in public/cards, or empty if there's no picture yet. */
  image: string
  /** Where scripts/fetch-images.mjs downloads a hand-entered card's picture from. */
  imageUrl?: string
  /** "official" = from the TBC checklist; "manual" = added by hand. */
  source: 'official' | 'manual'
  /** Things to check: shown on the card's page until confirmed. */
  flags: string[]
  notes: string
  sources: Source[]
}

export interface CardSet {
  code: string
  name: string
  category: Category
  releaseDate: string
  note?: string
}

export const cards = rawCards as Card[]
export const sets = [...(rawSets as CardSet[]), ...(rawManualSets as CardSet[])]

const setByCode = new Map(sets.map((s) => [s.code, s]))
export function getSet(code: string): CardSet | undefined {
  return setByCode.get(code)
}

export const CATEGORY_LABELS: Record<Category, string> = {
  base: 'Season card',
  chase: 'Chase',
  auto: 'Autograph',
  promo: 'Promo',
}

/** Every parallel name in the order the checklists list them, Season 2's extras included. */
export const PARALLELS: string[] = (() => {
  const order: string[] = []
  for (const c of cards) {
    c.parallels.forEach((p, i) => {
      if (order.includes(p.name)) return
      // Insert a new name straight after the parallel that comes before it on this card.
      const prev = i > 0 ? order.indexOf(c.parallels[i - 1].name) : -1
      order.splice(prev + 1, 0, p.name)
    })
  }
  return order
})()

/** Sum of every parallel's print run. */
export function totalPrinted(card: Card): number | null {
  if (!card.parallels.length) return null
  return card.parallels.reduce((s, p) => s + (p.printRun ?? 0), 0)
}

export function rarest(card: Card): number | null {
  const runs = card.parallels.map((p) => p.printRun).filter((n): n is number => !!n)
  return runs.length ? Math.min(...runs) : null
}

export function imageUrl(card: Card): string {
  return card.image ? `${import.meta.env.BASE_URL}cards/${card.image}` : ''
}

export function formatDate(iso: string | null): string {
  if (!iso) return 'Date unknown'
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatNumber(n: number): string {
  return n.toLocaleString('en-GB')
}
