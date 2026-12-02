import { Link } from "react-router-dom";
import { LEVEL_LABELS, labelFor } from "../courses/courseLabels.js";

const SORT_OPTIONS = [
  { value: "createdAt", label: "Plus récents" },
  { value: "publishedAt", label: "Plus récemment publiés" },
  { value: "popular", label: "Les plus populaires" },
];

function artTone(index) {
  return ["mint", "blue", "pink", "yellow"][index % 4];
}

function CourseCard({ course, index }) {
  return (
    <article className="catalogue-card oc-course">
      <div className={`catalogue-card__art oc-course-art oc-course-art--${artTone(index)}`} aria-hidden="true">
        <svg viewBox="0 0 48 48" focusable="false">
          <path d="M8 18 24 9l16 9-16 9-16-9Z" />
          <path d="M14 22v10c6 5 14 5 20 0V22" />
          <path d="M40 18v11" />
        </svg>
      </div>
      <div className="catalogue-card__body oc-course-copy">
        <div className="catalogue-card__badges">
          <span className="status-badge status-badge--published">Publié</span>
          <span className="status-badge status-badge--neutral">
            {labelFor(LEVEL_LABELS, course.level)}
          </span>
        </div>
        <h3>{course.title}</h3>
        <p>{course.description}</p>
        <dl className="catalogue-card__meta">
          <div>
            <dt>Catégorie</dt>
            <dd>{course.category || "Non renseignée"}</dd>
          </div>
          <div>
            <dt>Durée estimée</dt>
            <dd>{course.estimatedDuration ? `${course.estimatedDuration} min` : "—"}</dd>
          </div>
          {typeof course.enrollmentCount === "number" ? (
            <div>
              <dt>Apprenants</dt>
              <dd>{course.enrollmentCount}</dd>
            </div>
          ) : null}
        </dl>
        <div className="oc-track" aria-hidden="true"><span style={{ width: "0%" }} /></div>
        <Link className="catalogue-card__link oc-action oc-action--secondary" to={`/courses/${course.id}`}>
          Voir le cours
        </Link>
      </div>
    </article>
  );
}

export function CataloguePage({
  courses,
  error,
  filters,
  onFilterChange,
  onReset,
  onRetry,
  status,
}) {
  const categories = Array.from(
    new Set([
      ...courses.map((course) => course.category).filter(Boolean),
      filters.category,
    ].filter(Boolean)),
  ).sort((a, b) => a.localeCompare(b, "fr"));

  const hasFilters = Boolean(
    filters.keyword.trim() || filters.category || filters.level || filters.sortBy !== "createdAt",
  );

  return (
    <div className="catalogue-page">
      <header className="oc-screen-head">
        <div>
          <h1>Découvrez votre prochain apprentissage.</h1>
          <p>Les cours publiés, filtrés localement, puis ouverts depuis leur fiche détaillée.</p>
        </div>
        <span className="oc-badge">CATALOGUE / 03</span>
      </header>

      <section className="catalogue-filters oc-card" aria-label="Filtrer les cours">
        <form className="oc-form-grid" onSubmit={(event) => event.preventDefault()} role="search">
          <label className="oc-field form-field">
            <span>Rechercher</span>
            <input
              onChange={(event) => onFilterChange("keyword", event.target.value)}
              placeholder="Titre ou description"
              type="search"
              value={filters.keyword}
            />
          </label>
          <label className="oc-field form-field">
            <span>Niveau</span>
            <select
              onChange={(event) => onFilterChange("level", event.target.value)}
              value={filters.level}
            >
              <option value="">Tous les niveaux</option>
              {Object.entries(LEVEL_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <label className="oc-field form-field">
            <span>Catégorie</span>
            <select
              onChange={(event) => onFilterChange("category", event.target.value)}
              value={filters.category}
            >
              <option value="">Toutes les catégories</option>
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </label>
          <label className="oc-field form-field">
            <span>Ordre</span>
            <select
              onChange={(event) => onFilterChange("sortBy", event.target.value)}
              value={filters.sortBy}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
        </form>
        <div className="catalogue-filters__footer">
          <p aria-live="polite" aria-busy={status === "loading"}>
            {status === "loading"
              ? "Chargement du catalogue…"
              : status === "success"
                ? `${courses.length} cours proposé${courses.length > 1 ? "s" : ""}`
                : "Catalogue non chargé"}
          </p>
          {hasFilters ? (
            <button className="catalogue-reset oc-action oc-action--secondary" onClick={onReset} type="button">
              Réinitialiser les filtres
            </button>
          ) : null}
        </div>
      </section>

      <section aria-live="polite" className="catalogue-results">
        {status === "loading" ? (
          <div className="catalogue-state oc-notice" role="status">
            <span className="catalogue-spinner" aria-hidden="true" />
            <p>Les cours publiés sont demandés au serveur…</p>
          </div>
        ) : null}

        {status === "error" ? (
          <div className="catalogue-state catalogue-state--error oc-notice oc-notice--error" role="alert">
            <h2>Le catalogue n’a pas pu être chargé</h2>
            <p>{error?.message || "Une erreur inattendue est survenue."}</p>
            <button className="catalogue-action" onClick={onRetry} type="button">
              Réessayer
            </button>
          </div>
        ) : null}

        {status === "success" && courses.length === 0 ? (
          <div className="catalogue-state oc-notice">
            <h2>Aucun cours publié</h2>
            <p>
              {hasFilters
                ? "Aucun cours ne correspond à ces filtres. Réinitialisez la recherche pour élargir les résultats."
                : "Le catalogue ne contient pas encore de cours publié."}
            </p>
          </div>
        ) : null}

        {status === "success" && courses.length > 0 ? (
          <div className="catalogue-grid oc-course-grid">
            {courses.map((course, index) => (
              <CourseCard course={course} index={index} key={course.id} />
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
