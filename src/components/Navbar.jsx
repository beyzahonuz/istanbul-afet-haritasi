import { NavLink } from 'react-router-dom'
import ThemeToggle from './ThemeToggle'

function Navbar({ theme, onThemeToggle }) {
  return (
    <header className="navbar">
      <NavLink className="brand" to="/">
        <span className="brand-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" role="img" aria-label="Güvenli alan">
            <path d="M12 2.5 5 5.6v5.8c0 4.7 2.9 8.1 7 10.1 4.1-2 7-5.4 7-10.1V5.6l-7-3.1Z" />
            <path d="M12 6.7c2.3 0 4.2 1.8 4.2 4.1 0 2.9-4.2 6.7-4.2 6.7s-4.2-3.8-4.2-6.7c0-2.3 1.9-4.1 4.2-4.1Zm0 2.4a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Z" />
          </svg>
        </span>
        <span>İstanbul Toplanma Haritası</span>
      </NavLink>

      <nav className="nav-menu" aria-label="Ana menü">
        <NavLink to="/">Ana Sayfa</NavLink>
        <NavLink to="/map">Harita</NavLink>
        <NavLink to="/guide">Afet Bilgisi</NavLink>
        <NavLink to="/about">Hakkında</NavLink>
      </nav>

      <ThemeToggle theme={theme} onToggle={onThemeToggle} />
    </header>
  )
}

export default Navbar
