const navigationIcons = {
  home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
  courses: <><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 0 4 22.5v-18Z" /><path d="M4 18a2.5 2.5 0 0 1 2.5-2.5H20M8 6h7" /></>,
  profile: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
}

function NavigationIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {navigationIcons[name] || navigationIcons.home}
    </svg>
  )
}

export function AppShell({ activeView, navigation, onLogout, onNavigate, roleLabel, user, children }) {
  const currentPage = navigation.find((item) => item.id === activeView) || navigation[0]
  const displayName = user.name || user.email
  const initials = displayName.slice(0, 2).toUpperCase()

  return (
    <div className="app-shell oc-app-window">
      <header className="app-header oc-app-top">
        <span className="oc-search-look">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true" focusable="false">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          Explorez votre espace d’apprentissage
        </span>
        <span className="oc-avatar" aria-hidden="true">{initials}</span>
        <span className="oc-identity">
          <strong>{displayName}</strong>
          <span className="oc-muted">/ {roleLabel}</span>
        </span>
        <button className="logout-button oc-logout" onClick={onLogout} type="button">
          Se déconnecter
        </button>
      </header>

      <div className="oc-workspace">
        <aside className="app-sidebar oc-sidebar">
          <strong className="app-sidebar__brand oc-brand">OPEN <span>CAMPUS</span></strong>
          <span className="oc-workspace-label">WORKSPACE</span>
          <nav className="app-navigation oc-nav" aria-label="Navigation principale">
            {navigation.map((item) => (
              <button
                aria-current={item.id === currentPage.id ? 'page' : undefined}
                className={`app-navigation__item oc-nav__item${item.id === currentPage.id ? ' is-active' : ''}`}
                key={item.id}
                onClick={() => onNavigate(item.id)}
                type="button"
              >
                <NavigationIcon name={item.icon} />
                {item.label}
              </button>
            ))}
          </nav>
          <div className="oc-sidebar-foot">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
              <path d="m3 9 9-5 9 5-9 5-9-5Z" />
              <path d="M7 12v5c3 3 7 3 10 0v-5M21 9v6" />
            </svg>
            <span>Faites de la place<br />à votre prochaine idée.</span>
          </div>
        </aside>

        <main className="app-content oc-main">
          <div className="oc-screen-head">
            <div>
              <h1>{currentPage.label}</h1>
              <p>{roleLabel} / Espace de travail</p>
            </div>
            <span className="oc-badge">ESPACE · {currentPage.id.slice(0, 2).toUpperCase()}</span>
          </div>
          {children}
        </main>
      </div>
    </div>
  )
}
