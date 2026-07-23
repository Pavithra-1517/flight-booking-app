export default function NavBar({ page, onNavigate, theme, onToggleTheme, user }) {
  const initials = user?.name
    ? user.name
        .split(' ')
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '?'

  return (
    <header className="top-bar">
      <div className="brand" onClick={() => onNavigate('home')} role="button" tabIndex={0}>
        <span className="brand-mark">✈</span>
        <span className="brand-name">SkyRoute</span>
      </div>

      <nav className="nav-tabs">
        <button
          className={page === 'home' || page === 'results' || page === 'passenger' || page === 'confirmation' ? 'active' : ''}
          onClick={() => onNavigate('home')}
        >
          Home
        </button>
        <button className={page === 'trips' ? 'active' : ''} onClick={() => onNavigate('trips')}>
          My Trips
        </button>
        <button className={page === 'profile' ? 'active' : ''} onClick={() => onNavigate('profile')}>
          Profile
        </button>
      </nav>

      <div className="nav-right">
        <button
          className="theme-toggle"
          onClick={onToggleTheme}
          aria-label="Toggle dark mode"
          title="Toggle dark mode"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
        <button className="avatar-btn" onClick={() => onNavigate('profile')} aria-label="Open profile">
          {user?.avatar ? (
            <img src={user.avatar} alt="" className="avatar-img" />
          ) : (
            <span className="avatar-fallback">{initials}</span>
          )}
        </button>
      </div>
    </header>
  )
}
