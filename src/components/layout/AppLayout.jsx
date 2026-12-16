import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useFocusOnNavigate } from '../../hooks/useFocusOnNavigate.js'
import { ErrorBoundary } from './ErrorBoundary.jsx'
import { PlannerGate } from './PlannerGate.jsx'

const NAV_ITEMS = [
  { to: '/assignments', label: 'Assignments' },
  { to: '/subjects', label: 'Subjects' },
]

export function AppLayout() {
  const { pathname } = useLocation()
  const mainRef = useFocusOnNavigate()
  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <header className="topbar">
        <div className="topbar__inner">
          <Link to="/" className="brand">
            <span className="brand__mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18">
                <path
                  d="M5 12.5l4.5 4.5L19 7.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            Study Planner
          </Link>
          <nav aria-label="Main" className="nav">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} className="nav__link">
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main id="main" className="container" tabIndex={-1} ref={mainRef}>
        <ErrorBoundary key={pathname}>
          <PlannerGate>
            <Outlet />
          </PlannerGate>
        </ErrorBoundary>
      </main>
    </div>
  )
}
