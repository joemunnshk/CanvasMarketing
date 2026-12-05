import { createRootRoute, Link, Outlet } from '@tanstack/react-router'
import { cards } from '../lib/cards'
import { useTitle } from '../lib/page'

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFound,
})

function NotFound() {
  useTitle('Page not found')
  return (
    <div className="empty">
      <p>That page doesn't exist.</p>
      <Link to="/">Back to all cards</Link>
    </div>
  )
}

function RootLayout() {
  return (
    <>
      <header className="site-header">
        <Link to="/" className="brand">
          <span className="brand-name">
            TBC <em>Index</em>
          </span>
        </Link>
        <nav className="site-nav">
          <Link to="/" activeOptions={{ exact: true, includeSearch: false }}>
            Cards
          </Link>
          <Link to="/sets">Sets</Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="site-foot">
        <span>{cards.length} entries</span>
        <span>
          Unofficial fan database. Not affiliated with Canvas Marketing, Adhesive Artifacts or Stephen Curry. Card art
          belongs to its owners.
        </span>
      </footer>
    </>
  )
}
