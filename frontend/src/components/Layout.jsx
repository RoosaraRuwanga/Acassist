export default function Layout({ pages, current, onNavigate, user, onLogout, children }) {
  return (
    <div className="app">
      <header className="topbar">
        <p className="brand">Study Planner</p>
        <nav aria-label="Main">
          <ul>
            {pages.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  aria-current={current === name ? 'page' : undefined}
                  onClick={() => onNavigate(name)}
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="account">
          <span>{user.fullName}</span>
          <button type="button" onClick={onLogout}>Log out</button>
        </div>
      </header>
      <main className="content">{children}</main>
    </div>
  );
}