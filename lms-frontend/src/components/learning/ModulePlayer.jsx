import { Link } from "react-router-dom";

const RESOURCE_LABELS = {
  document: "Document",
  video: "Vidéo",
  link: "Lien externe",
  image: "Image",
};

const MODULE_STATUS_LABELS = {
  available: "Disponible",
  completed: "Terminé",
  locked: "Verrouillé",
};

function ProgressBar({ value }) {
  return (
    <div
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={value}
      className="player-progress"
      role="progressbar"
    >
      <span style={{ width: `${value}%` }} />
    </div>
  );
}

function ModuleLink({ courseId, module }) {
  const to = `/learn/${courseId}/modules/${module.id}`;

  if (module.status === "locked") {
    return (
      <span aria-disabled="true" className="player-module player-module--locked oc-list-row">
        <span className="player-module__order" aria-hidden="true">
          {String(module.order ?? "").padStart(2, "0")}
        </span>
        <span className="player-module__copy">
          <strong>{module.title}</strong>
          <small>Terminez le module précédent pour l’ouvrir</small>
        </span>
        <span className="player-module__status">Verrouillé</span>
      </span>
    );
  }

  return (
    <Link className="player-module oc-list-row" to={to}>
      <span className="player-module__order" aria-hidden="true">
        {String(module.order ?? "").padStart(2, "0")}
      </span>
      <span className="player-module__copy">
        <strong>{module.title}</strong>
        <small>{MODULE_STATUS_LABELS[module.status] || module.status}</small>
      </span>
      <span className="player-module__status" aria-hidden="true">→</span>
    </Link>
  );
}

export function ModulePlayer({
  activeIndex,
  completion,
  consultation,
  courseId,
  error,
  modules,
  module,
  onComplete,
  onConsult,
  onRetry,
  progress,
  status,
}) {
  if (status === "loading") {
    return (
      <div className="learning-state" role="status">
        <span className="catalogue-spinner" aria-hidden="true" />
        <p>Chargement de votre parcours…</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="learning-state learning-state--error" role="alert">
        <h2>{error?.status === 403 ? "Cours non accessible" : "Parcours indisponible"}</h2>
        <p>{error?.message || "Votre parcours n’a pas pu être chargé."}</p>
        <div className="learning-state__actions">
          {error?.status === 403 ? null : (
            <button className="catalogue-action" onClick={onRetry} type="button">
              Réessayer
            </button>
          )}
          <Link className="catalogue-card__link" to="/learner/courses">
            Mes cours →
          </Link>
        </div>
      </div>
    );
  }

  if (!module) {
    return (
      <div className="learning-state">
        <h2>Module introuvable</h2>
        <p>Ce module ne fait pas partie du parcours publié de ce cours.</p>
        <Link className="catalogue-action" to={`/learn/${courseId}`}>
          Reprendre le cours
        </Link>
      </div>
    );
  }

  const isLocked = module.status === "locked";
  const isCompleted = module.status === "completed";
  const pendingResources = module.resources.filter((resource) => !resource.consulted).length;
  const nextModule = modules[activeIndex + 1];
  const previousModule = modules[activeIndex - 1];
  const percentage = Number(progress?.percentage) || 0;

  return (
    <div className="player-layout oc-content-grid">
      <aside className="player-sidebar oc-card" aria-label="Modules du cours">
        <div className="player-sidebar__header">
          <p className="eyebrow">VOTRE PARCOURS</p>
          <strong>{percentage} % terminé</strong>
          <ProgressBar value={percentage} />
        </div>
        <nav aria-label="Modules">
          {modules.map((item) => (
            <ModuleLink courseId={courseId} key={item.id} module={item} />
          ))}
        </nav>
        <Link className="player-back" to="/learner/courses">
          ← Mes cours
        </Link>
      </aside>

      <section className="player-content">
        <article className="player-header oc-hero">
          <div>
            <span className="oc-overline">
              MODULE {String(module.order ?? "").padStart(2, "0")} ·{" "}
              {MODULE_STATUS_LABELS[module.status] || module.status}
            </span>
            <h1>{module.title}</h1>
            <p>{module.description}</p>
            <p className="player-header__meta">
              {module.estimatedDuration ? `${module.estimatedDuration} min estimées` : "Durée non renseignée"}
              {" · "}
              {module.resources.length} ressource{module.resources.length > 1 ? "s" : ""}
            </p>
          </div>
          <div className="player-ring oc-ring" aria-hidden="true">
            {percentage}%
            <small>PROGRESSION</small>
          </div>
        </article>

        {isLocked ? (
          <div className="player-notice oc-notice" role="status">
            <h2>Ce module est verrouillé</h2>
            <p>
              Le serveur impose un parcours séquentiel : terminez le module
              précédent avant de celui-ci. Aucun bouton ne permet de le contourner.
            </p>
          </div>
        ) : null}

        <section className="player-card oc-card" aria-labelledby="player-resources-title">
          <div className="player-card__heading">
            <div>
              <p className="eyebrow">RESSOURCES</p>
              <h2 id="player-resources-title">Documents et liens du module</h2>
            </div>
            <span className="dashboard-pill">
              {module.resources.length - pendingResources}/{module.resources.length} consultées
            </span>
          </div>

          {module.resources.length === 0 ? (
            <p>Ce module ne contient pas encore de ressource.</p>
          ) : (
            <ul className="player-resources">
              {module.resources.map((resource) => {
                const isExternal = /^https?:\/\//i.test(resource.url || "");
                const title = resource.originalName || RESOURCE_LABELS[resource.type] || "Ressource";

                return (
                  <li className="player-resource oc-list-row" key={resource.id}>
                    <div>
                      <span className="player-resource__type">
                        {RESOURCE_LABELS[resource.type] || "Document"}
                      </span>
                      <strong>{title}</strong>
                      {isExternal ? (
                        <a href={resource.url} rel="noopener noreferrer" target="_blank">
                          Ouvrir la ressource <span aria-hidden="true">↗</span>
                        </a>
                      ) : (
                        <span className="player-resource__note">
                          Fichier fourni par le formateur
                        </span>
                      )}
                    </div>
                    {resource.consulted ? (
                      <span className="status-badge status-badge--published">Consultée</span>
                    ) : !isLocked && !isCompleted ? (
                      <button
                        className="catalogue-action"
                        disabled={consultation.pendingId === resource.id}
                        onClick={() => onConsult(resource.id)}
                        type="button"
                      >
                        {consultation.pendingId === resource.id
                          ? "Enregistrement…"
                          : "Marquer comme consultée"}
                      </button>
                    ) : (
                      <span className="status-badge status-badge--neutral">Non consultée</span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {consultation.error ? <p role="alert">{consultation.error}</p> : null}
        </section>

        <section className="player-actions" aria-live="polite">
          {isLocked ? null : isCompleted ? (
            <>
              <div className="player-notice player-notice--success oc-notice" role="status">
                <h2>Module terminé</h2>
                <p>Votre progression est enregistrée sur le serveur.</p>
              </div>
              {nextModule && nextModule.status !== "locked" ? (
                <Link className="detail-primary" to={`/learn/${courseId}/modules/${nextModule.id}`}>
                  Module suivant →
                </Link>
              ) : (
                <p>Il s’agit du dernier module publié de ce cours.</p>
              )}
            </>
          ) : (
            <>
              <button
                className="detail-primary"
                disabled={completion.pending || pendingResources > 0}
                onClick={onComplete}
                type="button"
              >
                {completion.pending ? "Validation en cours…" : "Terminer ce module"}
              </button>
              {pendingResources > 0 ? (
                <p>
                  Consultez les {pendingResources} ressource{pendingResources > 1 ? "s" : ""} restante
                  {pendingResources > 1 ? "s" : ""} avant de terminer le module.
                </p>
              ) : null}
              {completion.error ? <p role="alert">{completion.error}</p> : null}
              {completion.message ? <p className="detail-success" role="status">{completion.message}</p> : null}
            </>
          )}
        </section>

        <nav className="player-pagination" aria-label="Navigation entre les modules">
          {previousModule ? (
            <Link to={`/learn/${courseId}/modules/${previousModule.id}`}>← Module précédent</Link>
          ) : (
            <span />
          )}
          {nextModule && nextModule.status !== "locked" ? (
            <Link to={`/learn/${courseId}/modules/${nextModule.id}`}>Module suivant →</Link>
          ) : null}
        </nav>
      </section>
    </div>
  );
}
