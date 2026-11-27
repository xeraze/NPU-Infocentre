import { Menu } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

const navItems = [
  { to: '/', label: 'Головна', end: true },
  { to: '/departments', label: 'Підрозділи', end: false },
  { to: '/ranks', label: 'Система звань', end: false },
  { to: '/exam', label: 'Тестування', end: false },
]

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="site-header">
      <div className="site-header__masthead">
        <div className="site-header__inner">
          <Link to="/" className="brand" onClick={() => setMenuOpen(false)} aria-label="Національна поліція України — довідковий центр ГУНП м. Одеса">
            <img
              className="brand__symbol"
              src={`${import.meta.env.BASE_URL}favicon.svg`}
              alt="Емблема Національної поліції України"
            />
            <span className="brand__copy">
              <span className="brand__name">НАЦІОНАЛЬНА ПОЛІЦІЯ УКРАЇНИ</span>
              <span className="brand__caption">ДОВІДКОВИЙ ЦЕНТР · ГУНП М. ОДЕСА</span>
            </span>
          </Link>

          <button
            className="mobile-menu-button"
            type="button"
            aria-label={menuOpen ? 'Закрити меню' : 'Відкрити меню'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(value => !value)}
          >
            <Menu size={23} />
          </button>
        </div>
      </div>

      <div className="navigation-bar">
        <nav className={`primary-nav${menuOpen ? ' primary-nav--open' : ''}`} aria-label="Основна навігація">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `primary-nav__link${isActive ? ' is-active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
