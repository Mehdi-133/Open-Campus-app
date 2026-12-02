import {
  ENROLLMENT_STATUS_LABELS,
  LEVEL_LABELS,
  labelFor,
  progressFor,
  usableEnrollments,
} from '../courses/courseLabels.js'
import { labelFor as userLabelFor, STATUS_LABELS } from '../users/userLabels.js'

function enrolledCourseId(enrollment) {
  const course = enrollment?.course
  return typeof course === 'object' ? course?._id || course?.id : course
}

function averageProgress(enrollments) {
  if (enrollments.length === 0) {
    return 0
  }

  const total = enrollments.reduce((sum, enrollment) => sum + progressFor(enrollment), 0)

  return Math.round(total / enrollments.length)
}

function artTone(index) {
  return ['blue', 'pink', 'mint', 'yellow'][index % 4]
}

function ProgressBar({ value }) {
  return (
    <div
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={value}
      className="progress-track oc-track"
      role="progressbar"
    >
      <span style={{ width: `${value}%` }} />
    </div>
  )
}

function DashboardPanel({ action, children, onAction, tone }) {
  return (
    <div className={`dashboard-state oc-notice${tone === 'error' ? ' oc-notice--error' : ''}`} role={tone === 'error' ? 'alert' : undefined}>
      <div>{children}</div>
      {action ? (
        <button className="dashboard-secondary oc-action oc-action--secondary" onClick={onAction} type="button">
          {action}
        </button>
      ) : null}
    </div>
  )
}

export function LearnerDashboard({ coursesError, coursesStatus, enrollments, onExplore, onLoadCourses, onNavigate, onOpenCourse, user }) {
  const firstName = user.name?.trim().split(/\s+/)[0]
  const courseEnrollments = usableEnrollments(enrollments)
  const missingCourses = enrollments.length - courseEnrollments.length
  const average = averageProgress(courseEnrollments)
  const completedCourses = courseEnrollments.filter(
    (enrollment) => enrollment.status === 'completed' || progressFor(enrollment) >= 100,
  ).length

  // The most advanced course still in progress is the most likely one to resume.
  // Completed courses are only used when nothing is left in progress.
  const activeEnrollments = courseEnrollments.filter(
    (enrollment) => enrollment.status !== 'completed' && progressFor(enrollment) < 100,
  )
  const candidates = activeEnrollments.length > 0 ? activeEnrollments : courseEnrollments
  const current = candidates.reduce((best, enrollment) => {
    if (!best) {
      return enrollment
    }

    return progressFor(enrollment) > progressFor(best) ? enrollment : best
  }, null)

  const userStatusLabel = userLabelFor(STATUS_LABELS, user.status)

  return (
    <div className="learner-dashboard" aria-label="Espace apprenant">
      <article className="learner-greeting__hero oc-hero">
        <div>
          <span className="oc-overline">VOTRE PROCHAIN CHAPITRE</span>
          <h2>{firstName ? `Bonjour ${firstName}.` : 'Bienvenue sur votre espace.'}</h2>
          <p>
            {current
              ? `Votre prochaine étape : poursuivre ${current.course.title}.`
              : 'Vos cours confirmés et votre progression apparaîtront ici.'}
          </p>
          {current ? (
            <button
              className="dashboard-primary"
              onClick={() => onOpenCourse(enrolledCourseId(current))}
              type="button"
            >
              Reprendre l’apprentissage
            </button>
          ) : (
            <button className="dashboard-primary" onClick={onExplore} type="button">
              Explorer le catalogue
            </button>
          )}
        </div>
        <div
          aria-hidden="true"
          className="learner-greeting__ring oc-ring"
          style={{ '--ring-progress': coursesStatus === 'success' ? `${average}%` : '0%' }}
        >
          {coursesStatus === 'success' ? `${average}%` : '—'}
          <small>PROGRESSION</small>
        </div>
      </article>

      {coursesStatus === 'success' ? (
        <div className="learner-stats oc-stat-grid" aria-label="Votre activité">
          <article className="stat-card oc-stat">
            <span>Cours inscrits</span>
            <strong>{courseEnrollments.length}</strong>
            <small>Confirmés par le serveur</small>
          </article>
          <article className="stat-card oc-stat">
            <span>Progression moyenne</span>
            <strong>{average} %</strong>
            <small>Sur vos cours inscrits</small>
          </article>
          <article className="stat-card oc-stat">
            <span>Cours terminés</span>
            <strong>{completedCourses}</strong>
            <small>Statut renvoyé par le serveur</small>
          </article>
        </div>
      ) : null}

      {coursesStatus === 'idle' ? (
        <DashboardPanel action="Charger mes cours" onAction={onLoadCourses}>
          <h3>Vos cours ne sont pas encore chargés</h3>
          <p>La liste de vos inscriptions est demandée au serveur uniquement lorsque vous cliquez ci-dessous.</p>
        </DashboardPanel>
      ) : null}

      {coursesStatus === 'loading' ? (
        <div className="dashboard-state oc-notice" role="status">
          <span className="dashboard-state__spinner" aria-hidden="true" />
          <div>
            <h3>Chargement de vos cours…</h3>
            <p>Vos inscriptions sont demandées au serveur.</p>
          </div>
        </div>
      ) : null}

      {coursesStatus === 'forbidden' ? (
        <DashboardPanel tone="error">
          <h3>Accès refusé</h3>
          <p>Le serveur a refusé cette demande. Votre session reste active.</p>
        </DashboardPanel>
      ) : null}

      {coursesStatus === 'error' ? (
        <DashboardPanel action="Réessayer" onAction={onLoadCourses} tone="error">
          <h3>Le chargement a échoué</h3>
          <p>{coursesError}</p>
        </DashboardPanel>
      ) : null}

      {coursesStatus === 'success' && courseEnrollments.length === 0 ? (
        <DashboardPanel action="Actualiser mes cours" onAction={onLoadCourses}>
          <h3>Aucun cours pour le moment</h3>
          <p>Le serveur n’a renvoyé aucune inscription pour votre compte.</p>
        </DashboardPanel>
      ) : null}

      {coursesStatus === 'success' && courseEnrollments.length > 0 ? (
        <>
          <div className="content-grid oc-content-grid">
            <section aria-label="Continuer à apprendre">
              <h3>Continuer à apprendre</h3>
              <div className="course-grid oc-course-grid">
                {courseEnrollments.map((enrollment, index) => {
                  const course = enrollment.course
                  const progress = progressFor(enrollment)

                  return (
                    <article className="course-tile oc-course" key={enrollment._id || enrollment.id}>
                      <div className={`catalogue-card__art oc-course-art oc-course-art--${artTone(index)}`} aria-hidden="true">
                        <svg viewBox="0 0 48 48" focusable="false">
                          <path d="M8 18 24 9l16 9-16 9-16-9Z" />
                          <path d="M14 22v10c6 5 14 5 20 0V22" />
                          <path d="M40 18v11" />
                        </svg>
                      </div>
                      <div className="course-copy oc-course-copy">
                        <div className="catalogue-card__badges">
                          <span className="status-badge status-badge--neutral">
                            {labelFor(LEVEL_LABELS, course.level)}
                          </span>
                          <strong>{progress} %</strong>
                        </div>
                        <h4>{course.title}</h4>
                        <small>
                          {course.category} · {labelFor(ENROLLMENT_STATUS_LABELS, enrollment.status)}
                        </small>
                        <ProgressBar value={progress} />
                        <button
                          className="course-tile__link oc-action oc-action--secondary"
                          onClick={() => onOpenCourse(enrolledCourseId(enrollment))}
                          type="button"
                        >
                          Continuer
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>

            <section aria-label="Votre parcours">
              <h3>Votre parcours</h3>
              {courseEnrollments.map((enrollment, index) => {
                const course = enrollment.course
                const progress = progressFor(enrollment)
                const done = progress >= 100 || enrollment.status === 'completed'

                return (
                  <div className="list-row oc-list-row" key={enrollment._id || enrollment.id}>
                    <span className="oc-number" aria-hidden="true">{done ? '✓' : String(index + 1).padStart(2, '0')}</span>
                    <span className="oc-row-main">
                      {course.title}
                      <small>
                        {done ? 'Parcours terminé' : `${progress} % · ${labelFor(ENROLLMENT_STATUS_LABELS, enrollment.status)}`}
                      </small>
                    </span>
                    <button
                      className="dashboard-secondary oc-action oc-action--secondary"
                      onClick={() => onOpenCourse(enrolledCourseId(enrollment))}
                      type="button"
                    >
                      Ouvrir
                    </button>
                  </div>
                )
              })}
              <p className="oc-tagline">
                Compte {userStatusLabel} · les étapes sont celles renvoyées par le serveur.
              </p>
            </section>
          </div>

          {missingCourses > 0 ? (
            <p className="dashboard-note oc-tagline">
              {missingCourses === 1
                ? '1 inscription référence un cours qui n’est plus disponible.'
                : `${missingCourses} inscriptions référencent un cours qui n’est plus disponible.`}
            </p>
          ) : null}

          <div className="oc-form-actions">
            <button className="dashboard-secondary oc-action oc-action--secondary" onClick={() => onNavigate('courses')} type="button">
              Voir mes cours
            </button>
            <button className="dashboard-secondary oc-action oc-action--secondary" onClick={() => onNavigate('profile')} type="button">
              Mon profil
            </button>
          </div>
        </>
      ) : null}
    </div>
  )
}
