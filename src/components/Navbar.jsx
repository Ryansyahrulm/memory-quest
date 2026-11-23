import { NavLink } from 'react-router-dom'
import './Navbar.css'

export default function Navbar() {
  return (
    <header className="navbar" role="banner">
      <div className="navbar-inner">
        <div className="navbar-brand-group">
          <NavLink to="/" className="navbar-brand">
            Memory Quest
          </NavLink>
          <span className="navbar-course-tag">OS SIMULATOR</span>
        </div>
        <nav aria-label="Navigasi Utama">
          <ul className="navbar-nav">
            <li>
              <NavLink
                to="/"
                end
                className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
              >
                Beranda
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/simulator"
                className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
              >
                Simulasi
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/compare"
                className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
              >
                Bandingkan
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/quest"
                className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
              >
                Quest
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/learn"
                className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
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
