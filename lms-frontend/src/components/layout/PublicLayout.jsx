import { Link, Outlet, useNavigate } from "react-router-dom";
import { BrandLogo } from "../common/BrandLogo.jsx";
import { useAuth } from "../../hooks/useAuth.js";

const HOME_BY_ROLE = {
  admin: "/admin/users",
  trainer: "/trainer/courses",
  learner: "/dashboard",
};

export function PublicLayout() {
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true, state: null });
  }

  return (
    <div className="public-shell">
      <header className="public-header">
        <Link className="public-header__brand" to="/courses">
          <BrandLogo />
        </Link>
        <nav className="public-header__nav" aria-label="Navigation publique">
          <Link to="/courses">Catalogue</Link>
          {isAuthenticated ? (
            <Link to={HOME_BY_ROLE[user?.role] || "/dashboard"}>Mon espace</Link>
          ) : null}
        </nav>
        <div className="public-header__account">
          {isAuthenticated ? (
            <>
              <span className="public-header__identity">
                {user?.name || user?.email}
              </span>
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
      <main className="public-main">
        <Outlet />
      </main>
    </div>
  );
}
