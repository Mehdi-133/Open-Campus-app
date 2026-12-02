import { initialFor, labelFor, ROLE_LABELS, STATUS_LABELS } from '../users/userLabels.js'

// Read-only profile built from the session profile certified by GET /api/auth/me.
// No editing yet: the backend exposes no validated profile-update contract.
export function LearnerProfilePage({ user }) {
  const displayName = user.name?.trim() || user.email || 'Compte sans nom'
  const statusLabel = labelFor(STATUS_LABELS, user.status)
  const roleLabel = labelFor(ROLE_LABELS, user.role)

  return (
    <section className="profile-grid" aria-label="Mon profil">
      <article className="profile-card">
        <div className="profile-card__hero oc-hero">
          <div>
            <span className="oc-overline">VOTRE COMPTE</span>
            <h2>{displayName}</h2>
            <p>{user.email || 'Adresse e-mail non renseignée'} · {roleLabel} · {statusLabel}</p>
          </div>
          <span className="profile-card__avatar oc-avatar" aria-hidden="true">{initialFor(user)}</span>
        </div>

        <dl className="profile-card__list">
          <div className="profile-card__row oc-list-row">
            <dt className="oc-number" aria-hidden="true">01</dt>
            <dd className="oc-row-main">
              Nom
              <small>{displayName}</small>
            </dd>
          </div>
          <div className="profile-card__row oc-list-row">
            <dt className="oc-number" aria-hidden="true">02</dt>
            <dd className="oc-row-main">
              Adresse e-mail
              <small>{user.email || 'Non renseignée'}</small>
            </dd>
          </div>
          <div className="profile-card__row oc-list-row">
            <dt className="oc-number" aria-hidden="true">03</dt>
            <dd className="oc-row-main">
              Rôle du compte
              <small>{roleLabel} · profil en lecture seule</small>
            </dd>
          </div>
        </dl>

        <p className="profile-card__note oc-tagline">
          Ces informations proviennent de votre compte certifié par le serveur à la connexion.
          Le mot de passe n’est jamais affiché.
        </p>
      </article>
    </section>
  )
}
