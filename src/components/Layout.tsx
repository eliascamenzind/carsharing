import { NavLink, Outlet } from 'react-router-dom'

export function Layout() {
  return (
    <div className="app-shell">
      <div className="app-frame">
        <header className="app-header">
          <div className="brand">
            <h1>Friends Carsharing</h1>
            <p>Shared cars, simple reservations, and quick trip logging.</p>
          </div>
          <nav className="nav-links" aria-label="Primary">
            <NavLink to="/" end className={getNavClassName}>
              Home
            </NavLink>
            <NavLink to="/reservations" className={getNavClassName}>
              Reservations
            </NavLink>
            <NavLink to="/admin" className={getNavClassName}>
              Admin
            </NavLink>
          </nav>
        </header>
        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function getNavClassName({ isActive }: { isActive: boolean }) {
  return isActive ? 'nav-link active' : 'nav-link'
}