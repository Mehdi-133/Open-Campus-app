import { Link } from "react-router-dom";
import { LEVEL_LABELS, labelFor } from "../courses/courseLabels.js";

function StatePanel({ actionLabel, children, onAction, title, tone = "info" }) {
  return (
    <section className={`detail-state detail-state--${tone}`} role={tone === "error" ? "alert" : undefined}>
      <h2>{title}</h2>
      <div>{children}</div>
      {actionLabel && onAction ? (
        <button className="catalogue-action" onClick={onAction} type="button">
          {actionLabel}
        </button>
      ) : null}
    </section>
  );
}

export function CourseDetailPage({
  action,
  course,
  enrollmentError,
  enrollmentRecordStatus,
  enrollmentStatus,
  enrolled,
  error,
  isAuthenticated,
  onEnroll,
  onRetry,
  onRetryEnrollment,
  status,
}) {
  if (status === "loading") {
    return (
      <div className="detail-state" role="status">
        <span className="catalogue-spinner" aria-hidden="true" />
        <p>Chargement de la fiche du cours…</p>
      </div>
    );
  }

  if (status === "error") {
    const missing = error?.status === 404;

    return (
      <StatePanel
        actionLabel={missing ? undefined : "Réessayer"}
        onAction={missing ? undefined : onRetry}
        title={missing ? "Cours introuvable" : "La fiche n’a pas pu être chargée"}
        tone={missing ? "info" : "error"}
      >
        <p>
          {missing
            ? "Ce cours n’est pas publié ou n’existe plus."
            : error?.message || "Une erreur inattendue est survenue."}
        </p>
        <Link className="catalogue-card__link" to="/courses">
          Retour au catalogue <span aria-hidden="true">→</span>
        </Link>
      </StatePanel>
    );
  }

  if (!course) {
    return <StatePanel title="Cours introuvable"><p>Cette fiche n’existe pas.</p></StatePanel>;
  }

  const program = Array.isArray(course.modules) ? course.modules : [];
  const objectives = Array.isArray(course.objectives) ? course.objectives : [];
  const isCompletedEnrollment = enrollmentRecordStatus === "completed";

  function renderEnrollmentAction() {
    if (!isAuthenticated) {
      return (
        <Link className="detail-primary" to="/login" state={{ from: { pathname: `/courses/${course.id}` } }}>
          Connectez-vous pour vous inscrire
        </Link>
      );
    }

    if (enrollmentStatus === "error") {
      return (
        <div className="detail-enrollment-error">
          <p>{enrollmentError?.message || "Votre inscription n’a pas pu être vérifiée."}</p>
          <button className="detail-primary" onClick={onRetryEnrollment} type="button">
            Réessayer la vérification
          </button>
        </div>
      );
    }

    if (enrolled) {
      return (
        <div className="detail-enrollment-action">
          <Link className="detail-primary" to={`/learn/${course.id}`}>
            {isCompletedEnrollment ? "Voir ma progression" : "Continuer le cours"}
          </Link>
          {action.message ? <p className="detail-success" role="status">{action.message}</p> : null}
        </div>
      );
    }

    if (action.message && enrollmentStatus === "loading") {
      return (
        <p className="detail-success" role="status">
          {action.message} Mise à jour de votre espace…
        </p>
      );
    }

    const verifying = enrollmentStatus === "loading";

    return (
      <div className="detail-enrollment-action">
        <button
          className="detail-primary"
          disabled={action.pending || verifying}
          onClick={onEnroll}
          type="button"
        >
          {action.pending
            ? "Inscription en cours…"
            : verifying
              ? "Vérification de votre inscription…"
              : "S’inscrire à ce cours"}
        </button>
        {action.error ? <p role="alert">{action.error}</p> : null}
      </div>
    );
  }

  return (
    <div className="course-detail">
      <header className="oc-screen-head">
        <div>
          <h1>Fiche du cours</h1>
          <p>Un parcours publié, consultable avant votre inscription.</p>
        </div>
        <span className="oc-badge">COURS / 04</span>
      </header>

      <Link className="detail-back" to="/courses">
        ← Retour au catalogue
      </Link>

      <section className="detail-hero oc-hero">
        <div className="detail-hero__copy">
          <p className="eyebrow">
            COURS PUBLIÉ · {labelFor(LEVEL_LABELS, course.level).toUpperCase()}
          </p>
          <h1>{course.title}</h1>
          <p className="detail-hero__description">{course.description}</p>
          <dl className="detail-hero__meta">
            <div>
              <dt>Catégorie</dt>
              <dd>{course.category || "Non renseignée"}</dd>
            </div>
            <div>
              <dt>Durée estimée</dt>
              <dd>{course.estimatedDuration ? `${course.estimatedDuration} min` : "—"}</dd>
            </div>
            <div>
              <dt>Formateur</dt>
              <dd>{course.trainer?.name || "Non renseigné"}</dd>
            </div>
          </dl>
          {renderEnrollmentAction()}
        </div>
        <aside className="detail-hero__panel" aria-label="Aperçu du cours">
          <span className="detail-hero__badge" aria-hidden="true">OC</span>
          <strong>{program.length} module{program.length > 1 ? "s" : ""}</strong>
          <p>Un parcours publié, consultable avant votre inscription.</p>
        </aside>
      </section>

      <div className="detail-columns oc-content-grid">
        <section className="detail-card oc-card">
          <p className="eyebrow">VOTRE PARCOURS</p>
          <h2>Programme du cours</h2>
          {program.length === 0 ? (
            <p>Aucun module publié n’est associé à ce cours pour le moment.</p>
          ) : (
            <ol className="detail-program">
              {program.map((module) => (
                <li key={module.id}>
                  <span className="detail-program__number" aria-hidden="true">
                    {String(module.order ?? "").padStart(2, "0")}
                  </span>
                  <div>
                    <h3>{module.title}</h3>
                    <p>{module.description}</p>
                    <span>
                      {module.estimatedDuration ? `${module.estimatedDuration} min` : "Durée non renseignée"}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        <aside className="detail-card oc-card">
          <p className="eyebrow">OBJECTIFS</p>
          <h2>Ce que vous allez apprendre</h2>
          {objectives.length === 0 ? (
            <p>Les objectifs de ce cours n’ont pas été renseignés.</p>
          ) : (
            <ul className="detail-objectives">
              {objectives.map((objective, index) => (
                <li key={`${objective}-${index}`}>
                  <span aria-hidden="true">✓</span> {objective}
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
