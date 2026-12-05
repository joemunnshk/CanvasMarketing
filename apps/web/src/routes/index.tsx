import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useMemo, useState, useEffect } from 'react'
import { cards, sets, getSet, PARALLELS, CATEGORY_LABELS, formatDate, type Card, type Category } from '../lib/cards'
import { CardTile } from '../components/CardTile'
import { rememberListSearch, useTitle } from '../lib/page'

type Sort = 'oldest' | 'checklist'

interface Filters {
  q?: string
  set?: string
  category?: Category
  parallel?: string
  picture?: 'with' | 'missing'
  /** Newest first unless set. */
  sort?: Sort
}

const str = (v: unknown) => (typeof v === 'string' && v ? v : undefined)
const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[]

export const Route = createFileRoute('/')({
  validateSearch: (s: Record<string, unknown>): Filters => ({
    q: str(s.q),
    set: str(s.set),
    category: CATEGORIES.includes(s.category as Category) ? (s.category as Category) : undefined,
    parallel: str(s.parallel),
    picture: s.picture === 'with' || s.picture === 'missing' ? s.picture : undefined,
    sort: s.sort === 'oldest' || s.sort === 'checklist' ? s.sort : undefined,
  }),
  component: CardsPage,
})

// Everything a visitor might type: name, number, people, the date written several ways, set and type.
const haystacks = new Map(
  cards.map((c) => {
    const d = c.date ? new Date(c.date + 'T00:00:00') : null
    const dateWords = d
      ? [c.date, formatDate(c.date), d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }), d.toLocaleDateString('en-US')]
      : ['date unknown']
    const set = getSet(c.set)
    return [
      c.id,
      [c.name, c.cardNo, c.subjects.join(' '), ...dateWords, set?.name, CATEGORY_LABELS[c.category], c.notes]
        .join(' ')
        .toLowerCase()
        .replace(/[’']/g, ''),
    ]
  }),
)

function matches(card: Card, f: Filters, words: string[]): boolean {
  if (f.set && card.set !== f.set) return false
  if (f.category && card.category !== f.category) return false
  if (f.parallel && !card.parallels.some((p) => p.name === f.parallel && (p.printRun ?? 0) > 0)) return false
  if (f.picture === 'missing' && card.image) return false
  if (f.picture === 'with' && !card.image) return false
  const hay = haystacks.get(card.id) ?? ''
  return words.every((w) => hay.includes(w))
}

const checklistOrder = new Map(cards.map((c, i) => [c.id, i]))
function sortCards(list: Card[], sort?: Sort): Card[] {
  if (sort === 'checklist') return list
  const dir = sort === 'oldest' ? 1 : -1
  // Undated cards go last either way; ties keep checklist order.
  return [...list].sort((a, b) => {
    if (!a.date || !b.date) return (a.date ? 0 : 1) - (b.date ? 0 : 1)
    return dir * a.date.localeCompare(b.date) || checklistOrder.get(a.id)! - checklistOrder.get(b.id)!
  })
}

function CardsPage() {
  const filters = Route.useSearch()
  const navigate = useNavigate({ from: '/' })
  const [query, setQuery] = useState(filters.q ?? '')
  useTitle(filters.set ? getSet(filters.set)?.name : undefined)

  useEffect(() => rememberListSearch(filters), [filters])
  // Keep the box in step when the URL changes from outside (back button, a link to a filtered list).
  useEffect(() => setQuery(filters.q ?? ''), [filters.q])

  // Debounce typing into the URL so every keystroke isn't a history entry.
  useEffect(() => {
    const t = setTimeout(() => {
      if ((filters.q ?? '') !== query) navigate({ search: (s) => ({ ...s, q: query || undefined }), replace: true })
    }, 200)
    return () => clearTimeout(t)
  }, [query, filters.q, navigate])

  const results = useMemo(() => {
    const words = (filters.q ?? '').toLowerCase().replace(/[’']/g, '').split(/\s+/).filter(Boolean)
    // Match the whole phrase first ("season 2", "oct 2025"); only if nothing has it, match the words anywhere.
    const phrase = words.length > 1 ? [words.join(' ')] : words
    let found = cards.filter((c) => matches(c, filters, phrase))
    if (!found.length && words.length > 1) found = cards.filter((c) => matches(c, filters, words))
    return sortCards(found, filters.sort)
  }, [filters])

  const set = (patch: Partial<Filters>) => navigate({ search: (s) => ({ ...s, ...patch }) })
  const active = Object.entries(filters).filter(([k, v]) => k !== 'sort' && v !== undefined).length
  const official = cards.filter((c) => c.source === 'official').length
  const emptyGroup = filters.set && active === 1 && !cards.some((c) => c.set === filters.set) ? getSet(filters.set) : undefined

  return (
    <div className="cards-page">
      <section className="hero">
        <h1>Every Steph Curry To Be Continued card</h1>
        <p>
          All {official} season cards with every parallel and print run, plus the chases, autographs and promos that the
          checklist leaves out.
        </p>
      </section>

      <div className="toolbar">
        <input
          className="search"
          type="search"
          placeholder="Search a name, date or set…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search cards"
          enterKeyHint="search"
        />
        <div className="filters">
          <select value={filters.set ?? ''} onChange={(e) => set({ set: e.target.value || undefined })} aria-label="Set">
            <option value="">All sets</option>
            {sets.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name}
              </option>
            ))}
          </select>
          <select
            value={filters.category ?? ''}
            onChange={(e) => set({ category: (e.target.value || undefined) as Category | undefined })}
            aria-label="Type"
          >
            <option value="">All types</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
          <select
            value={filters.parallel ?? ''}
            onChange={(e) => set({ parallel: e.target.value || undefined })}
            aria-label="Parallel"
          >
            <option value="">All parallels</option>
            {PARALLELS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <select
            value={filters.picture ?? ''}
            onChange={(e) => set({ picture: (e.target.value || undefined) as Filters['picture'] })}
            aria-label="Picture"
          >
            <option value="">Any picture</option>
            <option value="with">With picture</option>
            <option value="missing">Picture coming soon</option>
          </select>
          <select
            value={filters.sort ?? ''}
            onChange={(e) => set({ sort: (e.target.value || undefined) as Sort | undefined })}
            aria-label="Sort"
          >
            <option value="">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="checklist">Checklist order</option>
          </select>
          {active > 0 && (
            <button
              className="clear"
              onClick={() => {
                setQuery('')
                navigate({ search: filters.sort ? { sort: filters.sort } : {} })
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      <p className="result-count" aria-live="polite">
        {results.length === cards.length ? `${cards.length} entries` : `${results.length} of ${cards.length} entries`}
      </p>

      {results.length === 0 ? (
        <div className="empty">
          {emptyGroup ? (
            <p>Nothing in {emptyGroup.name} yet.</p>
          ) : (
            <p>No cards match {filters.q ? `“${filters.q}” with ` : ''}those filters.</p>
          )}
          <Link to="/" search={{}}>
            Show all cards
          </Link>
        </div>
      ) : (
        <ul className="card-grid">
          {results.map((card) => (
            <li key={card.id}>
              <CardTile card={card} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
