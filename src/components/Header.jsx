import { Link, NavLink, useLocation } from 'react-router-dom'
import ThemeToggle from './ThemeToggle.jsx'

export default function Header() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  return (
    <header className="top-bar">
      <div className="name-block">
        {!isHome && <Link to="/" className="brand-link">Siddharth Aphale</Link>}
      </div>
      <nav className="nav-links" aria-label="Main">
        <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}>
          Home
        </NavLink>
        <NavLink to="/research" className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}>
          Research
        </NavLink>
        <NavLink to="/blog" className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}>
          Blog
        </NavLink>
        <ThemeToggle />
      </nav>
    </header>
  )
}
