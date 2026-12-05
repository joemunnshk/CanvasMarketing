import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMemo, useState, useEffect } from 'react'
import { cards, sets, PARALLELS, CATEGORY_LABELS, type Card, type Category } from '../lib/cards'
import { CardTile } from '../components/CardTile'

interface Filters {
  q?: string
  set?: string
  category?: Category
  parallel?: string
  picture?: 'missing'
}

const str = (v: unknown) => (typeof v === 'string' && v ? v : undefined)
const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[]

export const Route = createFileRoute('/')({
  validateSearch: (s: Record<string, unknown>): Filters => ({
    q: str(s.q),
    set: str(s.set),
    category: CATEGORIES.includes(s.category as Category) ? (s.category as Category) : undefined,
    parallel: str(s.parallel),
    picture: s.picture === 'missing' ? 'missing' : undefined,
  }),
  component: CardsPage,
})

function matches(card: Card, f: Filters, needle: string): boolean {
  if (f.set && card.set !== f.set) return false
  if (f.category && card.category !== f.category) return false
  if (f.parallel && !card.parallels.some((p) => p.name === f.parallel && (p.printRun ?? 0) > 0)) return false
  if (f.picture === 'missing' && card.image) return false
  if (needle) {
    const hay = `${card.name} ${card.cardNo} ${card.subjects.join(' ')} ${card.date ?? ''} ${card.notes}`.toLowerCase()
    if (!needle.split(/\s+/).every((w) => hay.includes(w))) return false
  }
  return true
}

function CardsPage() {
  const filters = Route.useSearch()
  const navigate = useNavigate({ from: '/' })
  const [query, setQuery] = useState(filters.q ?? '')

  // Debounce typing into the URL so every keystroke isn't a history entry.
  useEffect(() => {
    const t = setTimeout(() => {
      if ((filters.q ?? '') !== query) navigate({ search: (s) => ({ ...s, q: query || undefined }), replace: true })
    }, 200)
    return () => clearTimeout(t)
  }, [query, filters.q, navigate])

  const results = useMemo(() => {
    const needle = (filters.q ?? '').trim().toLowerCase()
    return cards.filter((c) => matches(c, filters, needle))
  }, [filters])

  const set = (patch: Partial<Filters>) => navigate({ search: (s) => ({ ...s, ...patch }) })
  const active = Object.values(filters).filter((v) => v !== undefined).length
  const official = cards.filter((c) => c.source === 'official').length

  return (
    <div className="cards-page">
      <section className="hero">
        <h1>Every Steph Curry To Be Continued card</h1>
        <p>
          All {official} season cards with every parallel and print run, plus the chases, autographs and promos that the
          checklist leaves out. Search by name, moment or date.
        </p>
      </section>

      <div className="toolbar">
        <input
          className="search"
          type="search"
          placeholder="Search name, date or note…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search cards"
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
            onChange={(e) => set({ picture: e.target.value === 'missing' ? 'missing' : undefined })}
            aria-label="Picture"
          >
            <option value="">With or without picture</option>
            <option value="missing">Picture coming soon</option>
          </select>
          {active > 0 && (
            <button
              className="clear"
              onClick={() => {
                setQuery('')
                navigate({ search: {} })
              }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <p className="result-count">
        {results.length === cards.length ? `${cards.length} entries` : `${results.length} of ${cards.length} entries`}
      </p>

      {results.length === 0 ? (
        <div className="empty">No cards match those filters.</div>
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
