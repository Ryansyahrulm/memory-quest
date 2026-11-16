import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import './Navbar.css'

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)

  const toggleMenu = () => setIsOpen((prev) => !prev)
  const closeMenu = () => setIsOpen(false)

  return (
    <header className="navbar">
      <div className="navbar-inner">
          <div className="navbar-header">
            <NavLink to="/" className="navbar-brand" onClick={closeMenu}>
              Memory Quest
            </NavLink>
            <button
              type="button"
              className="navbar-toggle"
              onClick={toggleMenu}
              aria-expanded={isOpen}
              aria-controls="primary-navigation"
              aria-label={isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            >
              {isOpen ? (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <line x1="4" y1="4" x2="16" y2="16" />
                  <line x1="16" y1="4" x2="4" y2="16" />
                </svg>
              ) : (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <line x1="3" y1="5" x2="17" y2="5" />
                  <line x1="3" y1="10" x2="17" y2="10" />
                  <line x1="3" y1="15" x2="17" y2="15" />
                </svg>
              )}
            </button>
          </div>

          <nav
            id="primary-navigation"
            aria-label="Navigasi Utama"
            className={`navbar-menu ${isOpen ? 'is-open' : ''}`}
          >
            <ul className="navbar-nav">
              <li>
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  Beranda
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/simulator"
                  className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  Simulasi
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/compare"
                  className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  Bandingkan
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/quest"
                  className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  Quest
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/learn"
                  className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  Materi
                </NavLink>
              </li>
            </ul>
          </nav>
      </div>
    </header>
  )
}
