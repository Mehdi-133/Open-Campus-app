import { useState } from "react";
import { Link } from "react-router-dom";
import {
  EMPTY_COURSE_FORM,
  toCoursePayload,
  validateCourse,
} from "../../utils/trainerValidation.js";
import {
  formatDuration,
  formatLevel,
  formatStatus,
} from "./trainerLabels.js";

const STATUS_FILTERS = [
  { value: "all", label: "Tous les statuts" },
  { value: "draft", label: "Brouillons" },
  { value: "published", label: "Publiés" },
  { value: "archived", label: "Archivés" },
];

function courseValuesFrom(course) {
  return {
    title: course.title || "",
    description: course.description || "",
    objectivesText: Array.isArray(course.objectives)
      ? course.objectives.join("\n")
      : "",
    level: course.level || "beginner",
    category: course.category || "",
    estimatedDuration: String(course.estimatedDuration ?? ""),
  };
}

function nextStatusOptions(status) {
  if (status === "draft") {
    return [
      { value: "published", label: "Publier" },
      { value: "archived", label: "Archiver" },
    ];
  }
  if (status === "published") {
    return [
      { value: "draft", label: "Retirer" },
      { value: "archived", label: "Archiver" },
    ];
  }
  return [
    { value: "published", label: "Republier" },
    { value: "draft", label: "Brouillon" },
  ];
}

export function TrainerCoursesPage({
  actionError,
  courses,
  error,
  loading,
  onRetry,
  onSave,
  onStatusChange,
  pendingCourseId,
  statusFilter,
  onStatusFilterChange,
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [values, setValues] = useState(EMPTY_COURSE_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [saving, setSaving] = useState(false);

  function beginCreate() {
    setEditing(null);
    setValues(EMPTY_COURSE_FORM);
    setErrors({});
    setFormError("");
    setFormMessage("");
    setFormOpen(true);
  }

  function beginEdit(course) {
    setEditing(course);
    setValues(courseValuesFrom(course));
    setErrors({});
    setFormError("");
    setFormMessage("");
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
    setErrors({});
    setFormError("");
  }

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = validateCourse(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError("");
      return;
    }

    setSaving(true);
    setFormError("");
    setFormMessage("");

    try {
      const result = await onSave(toCoursePayload(values), editing?.id);
      setFormOpen(false);
      setEditing(null);
      setValues(EMPTY_COURSE_FORM);
      setFormMessage(result?.message || "Cours enregistré par le serveur.");
    } catch (requestError) {
      setFormError(
        requestError?.message || "Le cours n’a pas pu être enregistré.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="trainer-stack">
      <section className="trainer-toolbar card">
        <div>
          <p className="eyebrow">OPEN CAMPUS · FORMATEUR</p>
          <h2>Vos cours</h2>
          <p className="trainer-muted">
            Créez un cours, puis construisez son programme et suivez ses apprenants.
          </p>
        </div>
        <div className="trainer-toolbar__actions">
          <label className="trainer-inline-field">
            <span>Statut</span>
            <select
              value={statusFilter}
              onChange={(event) => onStatusFilterChange(event.target.value)}
            >
              {STATUS_FILTERS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <button
            className="trainer-button trainer-button--primary"
            onClick={beginCreate}
            type="button"
          >
            Nouveau cours
          </button>
        </div>
      </section>

      <p className="trainer-notice" aria-live="polite">
        {formMessage}
      </p>
      {actionError ? (
        <p className="trainer-alert" role="alert">
          {actionError}
        </p>
      ) : null}

      {formOpen ? (
        <form className="trainer-form card" onSubmit={handleSubmit} noValidate>
          <div className="trainer-form__heading">
            <div>
              <p className="eyebrow">
                {editing ? "MODIFIER LE COURS" : "NOUVEAU COURS"}
              </p>
              <h3>{editing ? editing.title : "Définir les informations du cours"}</h3>
            </div>
            <button
              className="trainer-button trainer-button--ghost"
              onClick={closeForm}
              type="button"
            >
              Annuler
            </button>
          </div>

          <div className="trainer-form__grid">
            <label className="trainer-field">
              <span>Titre</span>
              <input
                id="course-title"
                name="title"
                value={values.title}
                onChange={updateField}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? "course-title-error" : undefined}
              />
              {errors.title ? <em id="course-title-error">{errors.title}</em> : null}
            </label>

            <label className="trainer-field">
              <span>Catégorie</span>
              <input
                id="course-category"
                name="category"
                value={values.category}
                onChange={updateField}
                aria-invalid={Boolean(errors.category)}
                aria-describedby={errors.category ? "course-category-error" : undefined}
              />
              {errors.category ? <em id="course-category-error">{errors.category}</em> : null}
            </label>

            <label className="trainer-field">
              <span>Niveau</span>
              <select name="level" value={values.level} onChange={updateField}>
                <option value="beginner">Débutant</option>
                <option value="intermediate">Intermédiaire</option>
                <option value="advanced">Avancé</option>
              </select>
            </label>

            <label className="trainer-field">
              <span>Durée estimée (minutes)</span>
              <input
                id="course-duration"
                name="estimatedDuration"
                type="number"
                min="1"
                value={values.estimatedDuration}
                onChange={updateField}
                aria-invalid={Boolean(errors.estimatedDuration)}
                aria-describedby={
                  errors.estimatedDuration ? "course-duration-error" : undefined
                }
              />
              {errors.estimatedDuration ? (
                <em id="course-duration-error">{errors.estimatedDuration}</em>
              ) : null}
            </label>

            <label className="trainer-field trainer-field--wide">
              <span>Description</span>
              <textarea
                id="course-description"
                name="description"
                rows="3"
                value={values.description}
                onChange={updateField}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={
                  errors.description ? "course-description-error" : undefined
                }
              />
              {errors.description ? (
                <em id="course-description-error">{errors.description}</em>
              ) : null}
            </label>

            <label className="trainer-field trainer-field--wide">
              <span>Objectifs (un par ligne)</span>
              <textarea
                name="objectivesText"
                rows="3"
                value={values.objectivesText}
                onChange={updateField}
              />
            </label>
          </div>

          {formError ? (
            <p className="trainer-alert" role="alert">
              {formError}
            </p>
          ) : null}

          <div className="trainer-form__footer">
            <button
              className="trainer-button trainer-button--primary"
              type="submit"
              disabled={saving}
            >
              {saving ? "Enregistrement…" : editing ? "Enregistrer" : "Créer le cours"}
            </button>
            <span className="trainer-muted">
              Le statut initial est décidé par le serveur.
            </span>
          </div>
        </form>
      ) : null}

      <section className="trainer-results" aria-busy={loading} aria-live="polite">
        {loading ? (
          <div className="trainer-state card">
            <span className="trainer-spinner" aria-hidden="true" />
            <p>Chargement de vos cours…</p>
          </div>
        ) : null}

        {!loading && error ? (
          <div className="trainer-state trainer-state--error card">
            <p role="alert">{error.message || "Impossible de charger vos cours."}</p>
            <button className="trainer-button" onClick={onRetry} type="button">
              Réessayer
            </button>
          </div>
        ) : null}

        {!loading && !error && courses.length === 0 ? (
          <div className="trainer-state card">
            <h3>Aucun cours à afficher</h3>
            <p>Créez votre premier cours pour commencer à construire un programme.</p>
          </div>
        ) : null}

        {!loading && !error && courses.length > 0 ? (
          <>
            <p className="trainer-result-count">
              {courses.length} {courses.length > 1 ? "cours" : "cours"}
            </p>
            <div className="trainer-course-grid">
              {courses.map((course) => (
                <article className="trainer-course-card card" key={course.id}>
                  <div className="trainer-card__top">
                    <span className={`trainer-badge trainer-badge--${course.status}`}>
                      {formatStatus(course.status)}
                    </span>
                    <span className="trainer-card__category">{course.category}</span>
                  </div>
                  <h3>{course.title}</h3>
                  <p className="trainer-card__description">{course.description}</p>
                  <p className="trainer-card__meta">
                    {formatLevel(course.level)} · {formatDuration(course.estimatedDuration)}
                  </p>
                  <div className="trainer-card__actions">
                    <Link
                      className="trainer-link-button"
                      to={`/trainer/courses/${course.id}/builder`}
                    >
                      Programme →
                    </Link>
                    <Link
                      className="trainer-link-button"
                      to={`/trainer/courses/${course.id}/learners`}
                    >
                      Apprenants →
                    </Link>
                    <button
                      className="trainer-button trainer-button--small"
                      onClick={() => beginEdit(course)}
                      type="button"
                    >
                      Modifier
                    </button>
                  </div>
                  <div className="trainer-card__status-actions">
                    {nextStatusOptions(course.status).map((option) => (
                      <button
                        className="trainer-button trainer-button--small"
                        key={option.value}
                        onClick={() => onStatusChange(course, option.value)}
                        type="button"
                        disabled={pendingCourseId === course.id}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : null}
      </section>
    </div>
  );
}
