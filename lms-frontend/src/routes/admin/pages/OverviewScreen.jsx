import { useOutletContext } from "react-router-dom";

export function OverviewScreen() {
  const { navigateTo } = useOutletContext();

  return (
    <section className="dashboard-grid oc-content-grid" aria-label="Espace administrateur">
      <article className="dashboard-hero dashboard-hero--admin oc-hero">
        <div>
          <span className="oc-overline">OPEN CAMPUS · ADMIN</span>
          <h2>Un campus sain fonctionne discrètement.</h2>
          <p>Consultez les comptes et le catalogue confirmés par le serveur.</p>
        </div>
      </article>

      <section aria-label="Espaces de gestion">
        <h3>Espaces de gestion</h3>
        <div className="list-row oc-list-row">
          <span className="oc-number" aria-hidden="true">01</span>
          <span className="oc-row-main">
            Utilisateurs
            <small>Comptes et rôles de la plateforme</small>
          </span>
          <button className="dashboard-secondary oc-action oc-action--secondary" onClick={() => navigateTo("users")} type="button">
            Ouvrir
          </button>
        </div>
        <div className="list-row oc-list-row">
          <span className="oc-number" aria-hidden="true">02</span>
          <span className="oc-row-main">
            Cours
            <small>Catalogue complet, tous statuts confondus</small>
          </span>
          <button className="dashboard-secondary oc-action oc-action--secondary" onClick={() => navigateTo("courses")} type="button">
            Ouvrir
          </button>
        </div>
      </section>
    </section>
  );
}
