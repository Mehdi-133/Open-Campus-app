import { Link } from "react-router-dom";
import { formatStatus } from "./trainerLabels.js";

function percent(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(100, Math.max(0, number)) : 0;
}

export function LearnerProgressPage({
  courseId,
  error,
  learners,
  loading,
  onRetry,
  onSelectLearner,
  progress,
  progressError,
  progressLoading,
  progressRetry,
  selectedId,
}) {
  return (
    <div className="trainer-stack">
      <section className="trainer-toolbar card">
        <div>
          <p className="eyebrow">OPEN CAMPUS · SUIVI</p>
          <h2>Apprenants inscrits</h2>
          <p className="trainer-muted">
            Les inscriptions et les progression sont fournies par le serveur.
          </p>
        </div>
        <div className="trainer-toolbar__actions">
          <Link className="trainer-link-button" to="/trainer/courses">
            ← Mes cours
          </Link>
          {courseId ? (
            <Link
              className="trainer-link-button"
              to={`/trainer/courses/${courseId}/builder`}
            >
              Programme →
            </Link>
          ) : null}
        </div>
      </section>

      <div className="trainer-learners-layout">
        <section className="trainer-learners" aria-busy={loading} aria-live="polite">
          <h3>Inscrits</h3>
          {loading ? (
            <div className="trainer-state card">
              <span className="trainer-spinner" aria-hidden="true" />
              <p>Chargement des apprenants…</p>
            </div>
          ) : null}
          {!loading && error ? (
            <div className="trainer-state trainer-state--error card">
              <p role="alert">{error.message || "Impossible de charger les inscrits."}</p>
              <button className="trainer-button" onClick={onRetry} type="button">
                Réessayer
              </button>
            </div>
          ) : null}
          {!loading && !error && learners.length === 0 ? (
            <div className="trainer-state card">
              <p>Aucun apprenant inscrit à ce cours.</p>
            </div>
          ) : null}
          {!loading && !error && learners.length > 0 ? (
            <ul className="trainer-learner-list">
              {learners.map((enrollment) => {
                const learner = enrollment.learner || {};
                const learnerId = learner.id;

                return (
                  <li key={enrollment.id || learnerId}>
                    <button
                      aria-pressed={selectedId === learnerId}
                      className={`trainer-learner${
                        selectedId === learnerId ? " is-selected" : ""
                      }`}
                      onClick={() => onSelectLearner(learnerId)}
                      type="button"
                    >
                      <span className="trainer-learner__avatar" aria-hidden="true">
                        {(learner.name || "?").slice(0, 1).toUpperCase()}
                      </span>
                      <span className="trainer-learner__identity">
                        <strong>{learner.name}</strong>
                        <small>{learner.email}</small>
                      </span>
                      <span className="trainer-learner__progress">
                        {formatStatus(enrollment.status)} · {percent(enrollment.progress)} %
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </section>

        <section className="trainer-progress card" aria-live="polite">
          {!selectedId ? (
            <div className="trainer-state">
              <h3>Sélectionnez un apprenant</h3>
              <p>Sa progression détaillée s’affichera ici.</p>
            </div>
          ) : null}
          {selectedId && progressLoading ? (
            <div className="trainer-state">
              <span className="trainer-spinner" aria-hidden="true" />
              <p>Chargement de la progression…</p>
            </div>
          ) : null}
          {selectedId && !progressLoading && progressError ? (
            <div className="trainer-state trainer-state--error">
              <p role="alert">
                {progressError.message || "Impossible de charger cette progression."}
              </p>
              <button className="trainer-button" onClick={progressRetry} type="button">
                Réessayer
              </button>
            </div>
          ) : null}
          {selectedId && !progressLoading && !progressError && progress ? (
            <>
              <p className="eyebrow">PROGRESSION DÉTAILLÉE</p>
              <h3>{progress.course?.title || "Cours"}</h3>
              <label className="trainer-progress__bar">
                <span>Progression enregistrée</span>
                <progress
                  max="100"
                  value={percent(progress.enrollment?.progress)}
                >
                  {percent(progress.enrollment?.progress)} %
                </progress>
                <strong>{percent(progress.enrollment?.progress)} %</strong>
              </label>
              <p className="trainer-card__meta">
                {formatStatus(progress.enrollment?.status)}
              </p>
              <div className="trainer-progress__stats">
                <div>
                  <span>Modules terminés</span>
                  <strong>
                    {progress.modules?.completed ?? 0} / {progress.modules?.total ?? 0}
                  </strong>
                </div>
                <div>
                  <span>Ressources consultées</span>
                  <strong>
                    {progress.resources?.consulted ?? 0} / {progress.resources?.total ?? 0}
                  </strong>
                </div>
              </div>
              <h4>Modules</h4>
              {Array.isArray(progress.modules?.data) &&
              progress.modules.data.length > 0 ? (
                <ul className="trainer-progress-modules">
                  {progress.modules.data.map((module) => (
                    <li key={module.id || module._id}>
                      <span>{module.order}</span>
                      <span>{module.title}</span>
                      <span>{module.completed ? "Terminé" : "En cours"}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="trainer-muted">Aucun module publié.</p>
              )}
            </>
          ) : null}
        </section>
      </div>
    </div>
  );
}
