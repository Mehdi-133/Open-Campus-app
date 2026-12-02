import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";

const HOME_BY_ROLE = {
  admin: "/admin/users",
  trainer: "/trainer/courses",
  learner: "/dashboard",
};

export function PublicLayout() {
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();
  const displayName = user?.name || user?.email || ""

  function handleLogout() {
    logout();
    navigate("/login", { replace: true, state: null });
  }

  return (
    <div className="public-shell oc-app-window">
      <header className="public-header oc-app-top">
        <Link className="public-header__brand oc-brand" to="/courses">
          <strong>OPEN <span>CAMPUS</span></strong>
        </Link>
        <span className="oc-search-look">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true" focusable="false">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          Explorez votre espace d’apprentissage
        </span>
        <nav className="public-header__nav oc-nav" aria-label="Navigation publique">
          <Link to="/courses">Catalogue</Link>
          {isAuthenticated ? (
            <Link to={HOME_BY_ROLE[user?.role] || "/dashboard"}>Mon espace</Link>
          ) : null}
        </nav>
        <div className="public-header__account">
          {isAuthenticated ? (
            <>
              <span className="oc-avatar" aria-hidden="true">{displayName.slice(0, 2).toUpperCase()}</span>
              <span className="public-header__identity oc-identity">{displayName}</span>
              <button className="public-header__button" onClick={handleLogout} type="button">
                Se déconnecter
              </button>
            </>
          ) : (
            <Link className="public-header__button" to="/login">
              Se connecter
            </Link>
          )}
        </div>
      </header>
      <main className="public-main oc-main">
        <Outlet />
      </main>
    </div>
  );
}
