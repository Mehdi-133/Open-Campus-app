import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <main className="auth-page">
      <section className="information-panel" aria-live="polite">
        <h1>404 — Page introuvable</h1>
        <p>La page demandée n’existe pas.</p>
        <Link className="information-panel__action" to="/courses">
          Retour au catalogue
        </Link>
      </section>
    </main>
  );
}
