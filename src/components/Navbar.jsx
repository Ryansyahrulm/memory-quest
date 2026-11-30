import { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import './Navbar.css'

const NAV_ITEMS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/simulator', label: 'Simulasi' },
  { to: '/compare', label: 'Bandingkan' },
  { to: '/quest', label: 'Quest' },
  { to: '/learn', label: 'Materi' },
]

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)

  const toggleMenu = () => setIsOpen((prev) => !prev)
  const closeMenu = () => setIsOpen(false)

  // Tutup menu mobile saat tombol Escape ditekan
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  return (
    <header className="navbar" role="banner">
      <div className="navbar-inner">
        <div className="navbar-top">
          <div className="navbar-brand-group">
            <NavLink to="/" className="navbar-brand" onClick={closeMenu}>
              Memory Quest
            </NavLink>
            <span className="navbar-course-tag">OS SIMULATOR</span>
          </div>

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
            {NAV_ITEMS.map(({ to, label, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `navbar-link ${isActive ? 'active' : ''}`
                  }
                  onClick={closeMenu}
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
