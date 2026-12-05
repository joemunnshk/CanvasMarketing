import { createFileRoute, Link } from '@tanstack/react-router'
import { cards, sets, imageUrl, formatDate } from '../lib/cards'
import { useTitle } from '../lib/page'

const GROUP_LABELS: Record<string, string> = { base: 'Season', chase: 'Chase', auto: 'Autographs', promo: 'Promos' }

export const Route = createFileRoute('/sets')({
  component: SetsPage,
})

function SetsPage() {
  useTitle('Sets')
  return (
    <div className="sets-page">
      <section className="hero">
        <h1>Sets</h1>
        <p>The two To Be Continued seasons, with the chases and autographs pulled from them, then cards sold on their own.</p>
      </section>
      <ul className="set-list">
        {sets.map((s) => {
          const inSet = cards.filter((c) => c.set === s.code)
          const cover = inSet.find((c) => c.image)
          return (
            <li key={s.code}>
              <Link to="/" search={{ set: s.code }} className="set-row">
                <div className="set-cover">{cover && <img src={imageUrl(cover)} alt="" loading="lazy" />}</div>
                <div className="set-info">
                  <strong>{s.name}</strong>
                  <span className="set-meta">
                    {GROUP_LABELS[s.category] ?? s.category}
                    {s.releaseDate && ` · from ${formatDate(s.releaseDate)}`}
                  </span>
                </div>
                <div className="set-count">
                  <strong>{inSet.length}</strong>
                  <span>{inSet.length === 1 ? 'entry' : 'entries'}</span>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
