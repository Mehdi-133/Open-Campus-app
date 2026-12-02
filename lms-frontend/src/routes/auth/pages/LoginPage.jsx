import { useLocation, useNavigate } from "react-router-dom";
import { LoginForm } from "../../../components/auth/LoginForm.jsx";
import { useAuth } from "../../../hooks/useAuth.js";

const HOME_BY_ROLE = {
  admin: "/admin/users",
  trainer: "/trainer/courses",
  learner: "/dashboard",
};

const ROLE_PREFIX = {
  admin: "/admin",
  trainer: "/trainer",
  learner: "/learner",
};

// A "from" left by an earlier session must not send the new user into a route
// that their role cannot open. Guards remain the authority on the server side.
function canReturnTo(role, pathname) {
  if (typeof pathname !== "string") {
    return false;
  }

  // Public catalogue/detail routes are valid destinations for every certified role.
  if (pathname === "/courses" || pathname.startsWith("/courses/")) {
    return true;
  }

  if (pathname === "/dashboard") {
    return role === "learner";
  }

  if (pathname === "/learn" || pathname.startsWith("/learn/")) {
    return role === "learner";
  }

  const prefix = ROLE_PREFIX[role];

  return Boolean(prefix) && pathname.startsWith(prefix);
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleLogin(credentials) {
    const session = await login(credentials);
    const role = session.user?.role;
    const from = location.state?.from;
    const destination = canReturnTo(role, from?.pathname)
      ? `${from.pathname}${from.search || ""}${from.hash || ""}`
      : HOME_BY_ROLE[role] || HOME_BY_ROLE.learner;

    navigate(destination, { replace: true, state: null });
  }

  return (
    <main className="auth-page">
      <section className="auth-card oc-auth-layout">
        <aside className="auth-card__story oc-auth-art">
          <svg className="auth-card__art-mark" viewBox="0 0 64 64" focusable="false" aria-hidden="true">
            <path d="m8 26 24-14 24 14-24 14-24-14Z" />
            <path d="M18 33v14c8 8 20 8 28 0V33" />
            <path d="M56 26v20" />
          </svg>
          <div className="auth-card__story-copy">
            <h1>Votre prochain chapitre<br />commence ici.</h1>
            <p>Un espace pour les esprits curieux.<br />Apprenez quelque chose qui vous restera.</p>
          </div>
        </aside>
        <div className="auth-card__form oc-auth-fields">
          <LoginForm onSubmit={handleLogin} />
          <p className="oc-tagline">Authentification validée par le serveur Open Campus.</p>
        </div>
      </section>
    </main>
  );
}
