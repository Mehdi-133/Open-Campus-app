import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth.js";
import { useCourseResume } from "../../../hooks/useBrief2.js";

function moduleId(module) {
  return module?.id || module?._id || null;
}

export function LearnRedirectScreen() {
  const { courseId } = useParams();
  const { token } = useAuth();
  const [retryKey, setRetryKey] = useState(0);
  const { data, error, status } = useCourseResume(token, courseId, retryKey);

  if (status === "loading") {
    return (
      <div className="learning-state" role="status">
        <span className="catalogue-spinner" aria-hidden="true" />
        <p>Recherche de votre prochain module…</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="learning-state learning-state--error" role="alert">
        <h2>{error?.status === 403 ? "Cours non accessible" : "Reprise impossible"}</h2>
        <p>
          {error?.message || "Votre parcours n’a pas pu être chargé."}
        </p>
        <div className="learning-state__actions">
          {error?.status === 403 ? null : (
            <button className="catalogue-action" onClick={() => setRetryKey((key) => key + 1)} type="button">
              Réessayer
            </button>
          )}
          <Link className="catalogue-card__link" to="/courses">
            Explorer le catalogue →
          </Link>
        </div>
      </div>
    );
  }

  const currentModule = data?.currentModule;
  const target = moduleId(currentModule);

  if (!target) {
    return (
      <div className="learning-state">
        <h2>Parcours terminé</h2>
        <p>
          Tous les modules publiés de ce cours sont marqués comme terminés côté
          serveur. Votre progression est enregistrée.
        </p>
        <div className="learning-state__actions">
          <Link className="catalogue-action" to="/learner/courses">
            Voir mes cours
          </Link>
          <Link className="catalogue-card__link" to="/courses">
            Explorer le catalogue →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <Navigate
      replace
      to={`/learn/${courseId}/modules/${target}`}
    />
  );
}
