function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === 'dark'

  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Açık temaya geç' : 'Koyu temaya geç'}
      title={isDark ? 'Açık tema' : 'Koyu tema'}
    >
      {isDark ? (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 4.5V2m0 20v-2.5M4.5 12H2m20 0h-2.5M6.2 6.2 4.4 4.4m15.2 15.2-1.8-1.8m0-11.6 1.8-1.8M4.4 19.6l1.8-1.8" />
          <circle cx="12" cy="12" r="4.2" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.2 15.7A8 8 0 0 1 8.3 3.8 8.6 8.6 0 1 0 20.2 15.7Z" />
        </svg>
      )}
    </button>
  )
}

export default ThemeToggle
