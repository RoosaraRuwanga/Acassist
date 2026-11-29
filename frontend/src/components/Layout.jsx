export default function Layout({ pages, current, onNavigate, children }) {
  return (
    <div className="app">
      <header className="topbar">
        <p className="brand">Acassist</p>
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
      </header>
      <main className="content">{children}</main>
    </div>
  );
}
