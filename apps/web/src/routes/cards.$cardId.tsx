import { createFileRoute, Link, notFound, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { cards, getSet, imageUrl, totalPrinted, formatDate, formatNumber, CATEGORY_LABELS, type Card } from '../lib/cards'
import { CardArt } from '../components/CardArt'
import { lastListSearch, useTitle } from '../lib/page'

export const Route = createFileRoute('/cards/$cardId')({
  loader: ({ params }) => {
    const i = cards.findIndex((c) => c.id === params.cardId)
    if (i < 0) throw notFound()
    return { card: cards[i], prev: cards[i - 1], next: cards[i + 1] }
  },
  component: CardPage,
})

function printRunCell(p: Card['parallels'][number]) {
  if (p.printRun === null) return <span className="muted">Not listed</span>
  if (p.printRun === 0) return <span className="muted">Not made</span>
  return `/${p.printRun}`
}

function CardPage() {
  const { card, prev, next } = Route.useLoaderData()
  const navigate = useNavigate()
  const set = getSet(card.set)
  const total = totalPrinted(card)
  useTitle(card.cardNo ? `${card.name} (${card.cardNo})` : card.name)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (document.activeElement instanceof HTMLInputElement) return
      const to = e.key === 'ArrowLeft' ? prev : e.key === 'ArrowRight' ? next : undefined
      if (to) navigate({ to: '/cards/$cardId', params: { cardId: to.id } })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [prev, next, navigate])

  return (
    <article className="detail">
      <Link to="/" search={lastListSearch} className="back">
        ← All cards
      </Link>

      <div className="detail-layout">
        <div className="detail-art">
          <CardArt src={imageUrl(card)} alt={card.name} large />
        </div>

        <div className="detail-info">
          <div className="detail-kicker">
            {card.cardNo && <span>{card.cardNo}</span>}
            <span>{CATEGORY_LABELS[card.category]}</span>
            {card.source === 'manual' && <span className="badge-manual">Not on the checklist</span>}
          </div>
          <h1>{card.name}</h1>
          <p className="detail-subjects">
            {card.subjects.join(' & ')} · {formatDate(card.date)}
          </p>
          {set && (
            <Link to="/" search={{ set: set.code }} className="detail-set">
              {set.name}
            </Link>
          )}
          {/* The seasons' notes are about the checklist, so chases and autos pulled from a season don't repeat them. */}
          {set?.note && !(card.source === 'manual' && set.category === 'base') && <p className="set-note">{set.note}</p>}

          {card.flags.length > 0 && (
            <div className="flags">
              <h2>Needs confirming</h2>
              <ul>
                {card.flags.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          )}

          {card.parallels.length > 0 ? (
            <div className="parallels">
              <h2>Parallels</h2>
              <table>
                <thead>
                  <tr>
                    <th>Parallel</th>
                    <th>Print run</th>
                  </tr>
                </thead>
                <tbody>
                  {card.parallels.map((p) => (
                    <tr key={p.name}>
                      <td>
                        <Link to="/" search={{ parallel: p.name }}>
                          {p.name}
                        </Link>
                      </td>
                      <td>
                        {printRunCell(p)}
                        {p.headerPrintRun !== null && p.printRun !== null && p.printRun > 0 && p.printRun !== p.headerPrintRun && (
                          <span className="muted"> (header says /{p.headerPrintRun})</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
                {total !== null && (
                  <tfoot>
                    <tr>
                      <td>Total printed</td>
                      <td>
                        {formatNumber(total)}
                        {card.checklistTotal !== null && card.checklistTotal !== total && (
                          <span className="muted"> (checklist says {formatNumber(card.checklistTotal)})</span>
                        )}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          ) : (
            <p className="notes">Parallels and print runs haven't been published yet.</p>
          )}

          {card.notes && <p className="notes">{card.notes}</p>}

          {card.sources.length > 0 && (
            <div className="sources">
              <h2>Sources</h2>
              <ul>
                {card.sources.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noreferrer">
                      {s.label || s.url}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <nav className="pager">
            {prev ? (
              <Link to="/cards/$cardId" params={{ cardId: prev.id }}>
                ← {pagerLabel(prev)}
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link to="/cards/$cardId" params={{ cardId: next.id }}>
                {pagerLabel(next)} →
              </Link>
            )}
          </nav>
        </div>
      </div>
    </article>
  )
}

function pagerLabel(c: Card): string {
  return c.cardNo ? `${c.cardNo} · ${c.name}` : c.name
}
