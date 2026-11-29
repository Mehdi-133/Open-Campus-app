import { Link } from "react-router-dom";
import {
  ENROLLMENT_STATUS_LABELS,
  LEVEL_LABELS,
  labelFor,
  progressFor,
  usableEnrollments,
} from "../courses/courseLabels.js";

function courseId(enrollment) {
  const course = enrollment?.course;
  return typeof course === "object" ? course?._id || course?.id : course;
}

export function MyCoursesPage({ coursesError, coursesStatus, enrollments, onLoadCourses }) {
  const courses = usableEnrollments(enrollments);
  const missingCourses = enrollments.length - courses.length;

  return (
    <div className="my-courses-page">
      <section className="catalogue-hero my-courses-hero">
        <p className="eyebrow">MON APPRENTISSAGE</p>
        <h1>Mes cours</h1>
        <p>
          Retrouvez vos inscriptions confirmées et reprenez chaque parcours au
          module validé par le serveur.
        </p>
        <div className="my-courses-hero__actions">
          <button className="catalogue-action" disabled={coursesStatus === "loading"} onClick={onLoadCourses} type="button">
            {coursesStatus === "loading" ? "Chargement…" : "Charger mes cours"}
          </button>
          <Link className="catalogue-card__link" to="/courses">
            Explorer le catalogue →
          </Link>
        </div>
      </section>

      <section aria-live="polite" className="my-courses-results">
        {coursesStatus === "idle" ? (
          <div className="catalogue-state">
            <h2>Vos cours ne sont pas encore chargés</h2>
            <p>Les inscriptions sont demandées au serveur après votre action.</p>
          </div>
        ) : null}

        {coursesStatus === "loading" ? (
          <div className="catalogue-state" role="status">
            <span className="catalogue-spinner" aria-hidden="true" />
            <p>Chargement de vos cours…</p>
          </div>
        ) : null}

        {coursesStatus === "forbidden" ? (
          <div className="catalogue-state catalogue-state--error" role="alert">
            <h2>Accès refusé</h2>
            <p>Le serveur a refusé cette demande. Votre session reste active.</p>
          </div>
        ) : null}

        {coursesStatus === "error" ? (
          <div className="catalogue-state catalogue-state--error" role="alert">
            <h2>Le chargement a échoué</h2>
            <p>{coursesError}</p>
            <button className="catalogue-action" onClick={onLoadCourses} type="button">
              Réessayer
            </button>
          </div>
        ) : null}

        {coursesStatus === "success" && courses.length === 0 ? (
          <div className="catalogue-state">
            <h2>Aucun cours inscrit</h2>
            <p>Inscrivez-vous depuis une fiche de cours publiée pour commencer.</p>
          </div>
        ) : null}

        {coursesStatus === "success" && courses.length > 0 ? (
          <div className="catalogue-grid">
            {courses.map((enrollment) => {
              const course = enrollment.course;
              const id = courseId(enrollment);
              const progress = progressFor(enrollment);

              return (
                <article className="catalogue-card" key={enrollment._id || enrollment.id}>
                  <div className="catalogue-card__art catalogue-card__art--mint" aria-hidden="true">
                    <svg viewBox="0 0 48 48" focusable="false">
                      <path d="M8 18 24 9l16 9-16 9-16-9Z" />
                      <path d="M14 22v10c6 5 14 5 20 0V22" />
                    </svg>
                  </div>
                  <div className="catalogue-card__body">
                    <div className="catalogue-card__badges">
                      <span className="status-badge status-badge--neutral">
                        {labelFor(LEVEL_LABELS, course.level)}
                      </span>
                      <span className="status-badge status-badge--published">
                        {labelFor(ENROLLMENT_STATUS_LABELS, enrollment.status)}
                      </span>
                    </div>
                    <h3>{course.title}</h3>
                    <p>{course.description}</p>
                    <div className="my-courses-progress">
                      <div className="player-progress" aria-valuemax={100} aria-valuemin={0} aria-valuenow={progress} role="progressbar">
                        <span style={{ width: `${progress}%` }} />
                      </div>
                      <strong>{progress} %</strong>
                    </div>
                    <Link className="catalogue-card__link" to={`/learn/${id}`}>
                      Continuer <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}

        {missingCourses > 0 ? (
          <p className="dashboard-note">
            {missingCourses === 1
              ? "1 inscription référence un cours qui n’est plus disponible."
              : `${missingCourses} inscriptions référencent un cours qui n’est plus disponible.`}
          </p>
        ) : null}
      </section>
    </div>
  );
}
