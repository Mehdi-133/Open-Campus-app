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

function artTone(index) {
  return ["mint", "blue", "pink", "yellow"][index % 4];
}

function StatePanel({ children, title, tone }) {
  return (
    <div className={`catalogue-state oc-notice${tone === 'error' ? ' oc-notice--error' : ''}`} role={tone === 'error' ? 'alert' : undefined}>
      <h2>{title}</h2>
      {children}
    </div>
  );
}

export function MyCoursesPage({ coursesError, coursesStatus, enrollments, onLoadCourses }) {
  const courses = usableEnrollments(enrollments);
  const missingCourses = enrollments.length - courses.length;

  return (
    <div className="my-courses-page">
      <header className="oc-screen-head">
        <div>
          <h1>Mes cours</h1>
          <p>Les inscriptions confirmées par le serveur, prêtes à reprendre.</p>
        </div>
        <span className="oc-badge">APPRENANT / 07</span>
      </header>

      <article className="catalogue-hero my-courses-hero oc-hero">
        <div>
          <span className="oc-overline">VOTRE APPRENTISSAGE</span>
          <h2>Votre apprentissage, en un seul endroit.</h2>
          <p>Suivez vos cours inscrits et conservez le rythme.</p>
          <button className="catalogue-action" disabled={coursesStatus === "loading"} onClick={onLoadCourses} type="button">
            {coursesStatus === "loading" ? "Chargement…" : "Charger mes cours"}
          </button>
        </div>
      </article>

      <section aria-live="polite" className="my-courses-results">
        {coursesStatus === "idle" ? (
          <StatePanel title="Vos cours ne sont pas encore chargés">
            <p>Les inscriptions sont demandées au serveur après votre action.</p>
          </StatePanel>
        ) : null}

        {coursesStatus === "loading" ? (
          <div className="catalogue-state oc-notice" role="status">
            <span className="catalogue-spinner" aria-hidden="true" />
            <p>Chargement de vos cours…</p>
          </div>
        ) : null}

        {coursesStatus === "forbidden" ? (
          <StatePanel title="Accès refusé" tone="error">
            <p>Le serveur a refusé cette demande. Votre session reste active.</p>
          </StatePanel>
        ) : null}

        {coursesStatus === "error" ? (
          <StatePanel title="Le chargement a échoué" tone="error">
            <p>{coursesError}</p>
            <button className="catalogue-action" onClick={onLoadCourses} type="button">
              Réessayer
            </button>
          </StatePanel>
        ) : null}

        {coursesStatus === "success" && courses.length === 0 ? (
          <StatePanel title="Aucun cours inscrit">
            <p>Inscrivez-vous depuis une fiche de cours publiée pour commencer.</p>
            <Link className="catalogue-card__link oc-action oc-action--secondary" to="/courses">
              Explorer le catalogue
            </Link>
          </StatePanel>
        ) : null}

        {coursesStatus === "success" && courses.length > 0 ? (
          <div className="catalogue-grid oc-course-grid">
            {courses.map((enrollment, index) => {
              const course = enrollment.course;
              const id = courseId(enrollment);
              const progress = progressFor(enrollment);

              return (
                <article className="catalogue-card oc-course" key={enrollment._id || enrollment.id}>
                  <div className={`catalogue-card__art oc-course-art oc-course-art--${artTone(index)}`} aria-hidden="true">
                    <svg viewBox="0 0 48 48" focusable="false">
                      <path d="M8 18 24 9l16 9-16 9-16-9Z" />
                      <path d="M14 22v10c6 5 14 5 20 0V22" />
                    </svg>
                  </div>
                  <div className="catalogue-card__body oc-course-copy">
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
                      <ProgressBar value={progress} />
                    </div>
                    <div className="my-courses-progress__label"><strong>{progress} %</strong></div>
                    <Link className="catalogue-card__link oc-action oc-action--secondary" to={`/learn/${id}`}>
                      Continuer
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}

        {missingCourses > 0 ? (
          <p className="dashboard-note oc-tagline">
            {missingCourses === 1
              ? "1 inscription référence un cours qui n’est plus disponible."
              : `${missingCourses} inscriptions référencent un cours qui n’est plus disponible.`}
          </p>
        ) : null}
      </section>
    </div>
  );
}

function ProgressBar({ value }) {
  return (
    <div
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={value}
      className="player-progress oc-track"
      role="progressbar"
    >
      <span style={{ width: `${value}%` }} />
    </div>
  );
}
