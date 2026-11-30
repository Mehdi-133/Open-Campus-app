import { useState } from "react";
import { Link } from "react-router-dom";
import {
  EMPTY_MODULE_FORM,
  EMPTY_RESOURCE_FORM,
  toModulePayload,
  validateModule,
  validateResource,
} from "../../utils/trainerValidation.js";
import {
  formatDuration,
  formatFileSize,
  formatResourceType,
  formatStatus,
} from "./trainerLabels.js";

function moduleValuesFrom(module) {
  return {
    title: module.title || "",
    description: module.description || "",
    order: String(module.order ?? ""),
    estimatedDuration: String(module.estimatedDuration ?? ""),
    status: module.status || "draft",
  };
}

function resourceOrderFor(module) {
  return String((module.resources?.length || 0) + 1);
}

export function CourseBuilder({
  builder,
  error,
  feedback,
  loading,
  onDeleteModule,
  onDeleteResource,
  onRetry,
  onSaveModule,
  onSaveResource,
}) {
  const [moduleForm, setModuleForm] = useState(null);
  const [moduleErrors, setModuleErrors] = useState({});
  const [resourceForm, setResourceForm] = useState(null);
  const [resourceErrors, setResourceErrors] = useState({});
  const [confirmModuleId, setConfirmModuleId] = useState(null);
  const [confirmResourceKey, setConfirmResourceKey] = useState(null);
  const [localError, setLocalError] = useState("");
  const [localMessage, setLocalMessage] = useState("");

  const modules = builder?.modules || [];
  const course = builder?.course;

  function beginModule(module) {
    setModuleForm({
      id: module?.id || "new",
      values: module ? moduleValuesFrom(module) : {
        ...EMPTY_MODULE_FORM,
        order: String(modules.length + 1),
      },
    });
    setModuleErrors({});
    setLocalError("");
    setLocalMessage("");
  }

  function updateModuleField(event) {
    const { name, value } = event.target;
    setModuleForm((current) => ({
      ...current,
      values: { ...current.values, [name]: value },
    }));
    setModuleErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleModuleSubmit(event) {
    event.preventDefault();
    if (!moduleForm) return;

    const nextErrors = validateModule(moduleForm.values);
    if (Object.keys(nextErrors).length > 0) {
      setModuleErrors(nextErrors);
      return;
    }

    setLocalError("");
    setLocalMessage("");

    try {
      const result = await onSaveModule(
        toModulePayload(moduleForm.values),
        moduleForm.id === "new" ? null : moduleForm.id,
      );
      setModuleForm(null);
      setLocalMessage(result?.message || "Module enregistré par le serveur.");
    } catch (requestError) {
      setLocalError(requestError?.message || "Le module n’a pas pu être enregistré.");
    }
  }

  async function handleModuleStatus(module, nextStatus) {
    setLocalError("");
    setLocalMessage("");

    try {
      const result = await onSaveModule(
        { ...toModulePayload(moduleValuesFrom(module)), status: nextStatus },
        module.id,
      );
      setLocalMessage(result?.message || "Statut du module mis à jour.");
    } catch (requestError) {
      setLocalError(requestError?.message || "Le statut n’a pas pu être modifié.");
    }
  }

  async function handleDeleteModule(module) {
    setLocalError("");
    setLocalMessage("");

    try {
      const message = await onDeleteModule(module.id);
      setConfirmModuleId(null);
      setLocalMessage(message || "Module supprimé par le serveur.");
    } catch (requestError) {
      setLocalError(requestError?.message || "Le module n’a pas pu être supprimé.");
    }
  }

  function beginResource(module, mode) {
    setResourceForm({
      moduleId: module.id,
      mode,
      values: { ...EMPTY_RESOURCE_FORM, order: resourceOrderFor(module), file: null },
    });
    setResourceErrors({});
    setLocalError("");
    setLocalMessage("");
  }

  function updateResourceField(event) {
    const { name, value } = event.target;
    setResourceForm((current) => ({
      ...current,
      values: { ...current.values, [name]: value },
    }));
    setResourceErrors((current) => ({ ...current, [name]: undefined }));
  }

  function selectResourceFile(event) {
    const file = event.target.files?.[0] || null;
    setResourceForm((current) => ({
      ...current,
      values: { ...current.values, file },
    }));
    setResourceErrors((current) => ({ ...current, file: undefined }));
  }

  async function handleResourceSubmit(event) {
    event.preventDefault();
    if (!resourceForm) return;

    const nextErrors = validateResource(resourceForm.values, resourceForm.mode);
    if (Object.keys(nextErrors).length > 0) {
      setResourceErrors(nextErrors);
      return;
    }

    setLocalError("");
    setLocalMessage("");

    try {
      const result = await onSaveResource(
        resourceForm.moduleId,
        resourceForm.values,
        resourceForm.mode === "file" ? resourceForm.values.file : null,
      );
      setResourceForm(null);
      setLocalMessage(result?.message || "Ressource enregistrée par le serveur.");
    } catch (requestError) {
      setLocalError(requestError?.message || "La ressource n’a pas pu être enregistrée.");
    }
  }

  async function handleDeleteResource(moduleId, resourceId) {
    setLocalError("");
    setLocalMessage("");

    try {
      const message = await onDeleteResource(moduleId, resourceId);
      setConfirmResourceKey(null);
      setLocalMessage(message || "Ressource supprimée par le serveur.");
    } catch (requestError) {
      setLocalError(requestError?.message || "La ressource n’a pas pu être supprimée.");
    }
  }

  return (
    <div className="trainer-stack">
      <section className="trainer-toolbar card">
        <div>
          <p className="eyebrow">OPEN CAMPUS · PROGRAMME</p>
          <h2>{course ? course.title : "Programme du cours"}</h2>
          {course ? (
            <p className="trainer-card__meta">
              {formatStatus(course.status)} · {course.category} ·{" "}
              {formatDuration(course.estimatedDuration)}
            </p>
          ) : null}
        </div>
        <div className="trainer-toolbar__actions">
          <Link className="trainer-link-button" to="/trainer/courses">
            ← Mes cours
          </Link>
          {builder ? (
            <Link
              className="trainer-link-button"
              to={`/trainer/courses/${builder.courseId}/learners`}
            >
              Apprenants →
            </Link>
          ) : null}
          <button
            className="trainer-button trainer-button--primary"
            onClick={() => beginModule(null)}
            type="button"
            disabled={!course || feedback.pending}
          >
            Nouveau module
          </button>
        </div>
      </section>

      <p className="trainer-notice" aria-live="polite">
        {localMessage || feedback.message}
      </p>
      {localError ? (
        <p className="trainer-alert" role="alert">
          {localError}
        </p>
      ) : null}
      {!localError && feedback.error ? (
        <p className="trainer-alert" role="alert">
          {feedback.error}
        </p>
      ) : null}

      {moduleForm ? (
        <form className="trainer-form card" onSubmit={handleModuleSubmit} noValidate>
          <div className="trainer-form__heading">
            <h3>{moduleForm.id === "new" ? "Nouveau module" : "Modifier le module"}</h3>
            <button
              className="trainer-button trainer-button--ghost"
              onClick={() => setModuleForm(null)}
              type="button"
            >
              Annuler
            </button>
          </div>
          <div className="trainer-form__grid">
            <label className="trainer-field">
              <span>Titre</span>
              <input
                name="title"
                value={moduleForm.values.title}
                onChange={updateModuleField}
                aria-invalid={Boolean(moduleErrors.title)}
              />
              {moduleErrors.title ? <em>{moduleErrors.title}</em> : null}
            </label>
            <label className="trainer-field">
              <span>Ordre</span>
              <input
                name="order"
                type="number"
                min="1"
                value={moduleForm.values.order}
                onChange={updateModuleField}
                aria-invalid={Boolean(moduleErrors.order)}
              />
              {moduleErrors.order ? <em>{moduleErrors.order}</em> : null}
            </label>
            <label className="trainer-field">
              <span>Durée estimée (minutes)</span>
              <input
                name="estimatedDuration"
                type="number"
                min="1"
                value={moduleForm.values.estimatedDuration}
                onChange={updateModuleField}
                aria-invalid={Boolean(moduleErrors.estimatedDuration)}
              />
              {moduleErrors.estimatedDuration ? (
                <em>{moduleErrors.estimatedDuration}</em>
              ) : null}
            </label>
            <label className="trainer-field">
              <span>Statut</span>
              <select
                name="status"
                value={moduleForm.values.status}
                onChange={updateModuleField}
              >
                <option value="draft">Brouillon</option>
                <option value="published">Publié</option>
              </select>
            </label>
            <label className="trainer-field trainer-field--wide">
              <span>Description</span>
              <textarea
                name="description"
                rows="3"
                value={moduleForm.values.description}
                onChange={updateModuleField}
                aria-invalid={Boolean(moduleErrors.description)}
              />
              {moduleErrors.description ? <em>{moduleErrors.description}</em> : null}
            </label>
          </div>
          <div className="trainer-form__footer">
            <button
              className="trainer-button trainer-button--primary"
              type="submit"
              disabled={feedback.pending}
            >
              {feedback.pending ? "Enregistrement…" : "Enregistrer le module"}
            </button>
          </div>
        </form>
      ) : null}

      <section className="trainer-results" aria-busy={loading} aria-live="polite">
        {loading ? (
          <div className="trainer-state card">
            <span className="trainer-spinner" aria-hidden="true" />
            <p>Chargement du programme…</p>
          </div>
        ) : null}

        {!loading && error ? (
          <div className="trainer-state trainer-state--error card">
            <p role="alert">{error.message || "Impossible de charger ce programme."}</p>
            <button className="trainer-button" onClick={onRetry} type="button">
              Réessayer
            </button>
          </div>
        ) : null}

        {!loading && !error && modules.length === 0 ? (
          <div className="trainer-state card">
            <h3>Aucun module</h3>
            <p>Ajoutez un module pour créer le parcours de vos apprenants.</p>
          </div>
        ) : null}

        {!loading && !error && modules.length > 0 ? (
          <div className="trainer-module-list">
            {modules.map((module) => {
              const nextModuleStatus =
                module.status === "published" ? "draft" : "published";
              const resourceKey = (resourceId) => `${module.id}:${resourceId}`;

              return (
                <article className="trainer-module card" key={module.id}>
                  <div className="trainer-module__header">
                    <div>
                      <p className="eyebrow">MODULE {module.order}</p>
                      <h3>{module.title}</h3>
                      <p className="trainer-card__meta">
                        {formatStatus(module.status)} ·{" "}
                        {formatDuration(module.estimatedDuration)} ·{" "}
                        {module.resources.length}{" "}
                        {module.resources.length > 1 ? "ressources" : "ressource"}
                      </p>
                    </div>
                    <div className="trainer-module__actions">
                      <button
                        className="trainer-button trainer-button--small"
                        onClick={() => beginModule(module)}
                        type="button"
                        disabled={feedback.pending}
                      >
                        Modifier
                      </button>
                      <button
                        className="trainer-button trainer-button--small"
                        onClick={() => handleModuleStatus(module, nextModuleStatus)}
                        type="button"
                        disabled={feedback.pending}
                      >
                        {nextModuleStatus === "published" ? "Publier" : "Brouillon"}
                      </button>
                      <button
                        className="trainer-button trainer-button--small trainer-button--danger"
                        onClick={() =>
                          setConfirmModuleId(
                            confirmModuleId === module.id ? null : module.id,
                          )
                        }
                        type="button"
                        disabled={feedback.pending}
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>

                  {confirmModuleId === module.id ? (
                    <div className="trainer-confirm">
                      <span>Supprimer « {module.title} » ? Cette action est définitive.</span>
                      <button
                        className="trainer-button trainer-button--small"
                        onClick={() => handleDeleteModule(module)}
                        type="button"
                        disabled={feedback.pending}
                      >
                        Confirmer
                      </button>
                      <button
                        className="trainer-button trainer-button--small trainer-button--ghost"
                        onClick={() => setConfirmModuleId(null)}
                        type="button"
                      >
                        Annuler
                      </button>
                    </div>
                  ) : null}

                  <p className="trainer-module__description">{module.description}</p>

                  <div className="trainer-resources">
                    <h4>Ressources</h4>
                    {module.resources.length === 0 ? (
                      <p className="trainer-muted">Aucune ressource pour ce module.</p>
                    ) : (
                      <ul className="trainer-resource-list">
                        {module.resources.map((resource) => (
                          <li key={resource.id}>
                            <span className="trainer-resource__order">
                              {resource.order}
                            </span>
                            <span>
                              <strong>{formatResourceType(resource.type)}</strong>
                              {" · "}
                              {resource.originalName || resource.url}
                              {resource.size ? ` (${formatFileSize(resource.size)})` : ""}
                            </span>
                            {/^https?:\/\//i.test(resource.url) ? (
                              <a
                                href={resource.url}
                                target="_blank"
                                rel="noreferrer"
                              >
                                Ouvrir ↗
                              </a>
                            ) : null}
                            <button
                              className="trainer-button trainer-button--small"
                              onClick={() =>
                                setConfirmResourceKey(
                                  confirmResourceKey === resourceKey(resource.id)
                                    ? null
                                    : resourceKey(resource.id),
                                )
                              }
                              type="button"
                              disabled={feedback.pending}
                            >
                              Supprimer
                            </button>
                            {confirmResourceKey === resourceKey(resource.id) ? (
                              <span className="trainer-confirm trainer-confirm--inline">
                                <button
                                  className="trainer-button trainer-button--small trainer-button--danger"
                                  onClick={() =>
                                    handleDeleteResource(module.id, resource.id)
                                  }
                                  type="button"
                                  disabled={feedback.pending}
                                >
                                  Confirmer
                                </button>
                                <button
                                  className="trainer-button trainer-button--small trainer-button--ghost"
                                  onClick={() => setConfirmResourceKey(null)}
                                  type="button"
                                >
                                  Annuler
                                </button>
                              </span>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="trainer-resource-actions">
                    <button
                      className="trainer-button trainer-button--small"
                      onClick={() => beginResource(module, "link")}
                      type="button"
                      disabled={feedback.pending}
                    >
                      Ajouter un lien
                    </button>
                    <button
                      className="trainer-button trainer-button--small"
                      onClick={() => beginResource(module, "file")}
                      type="button"
                      disabled={feedback.pending}
                    >
                      Envoyer un fichier
                    </button>
                  </div>

                  {resourceForm?.moduleId === module.id ? (
                    <form
                      className="trainer-resource-form"
                      onSubmit={handleResourceSubmit}
                      noValidate
                    >
                      <p className="eyebrow">
                        {resourceForm.mode === "file"
                          ? "ENVOI DE FICHIER"
                          : "NOUVELLE RESSOURCE"}
                      </p>
                      <div className="trainer-form__grid">
                        {resourceForm.mode === "link" ? (
                          <>
                            <label className="trainer-field">
                              <span>Type</span>
                              <select
                                name="type"
                                value={resourceForm.values.type}
                                onChange={updateResourceField}
                              >
                                <option value="link">Lien</option>
                                <option value="video">Vidéo</option>
                                <option value="document">Document</option>
                              </select>
                            </label>
                            <label className="trainer-field">
                              <span>URL</span>
                              <input
                                name="url"
                                type="url"
                                value={resourceForm.values.url}
                                onChange={updateResourceField}
                                aria-invalid={Boolean(resourceErrors.url)}
                              />
                              {resourceErrors.url ? <em>{resourceErrors.url}</em> : null}
                            </label>
                          </>
                        ) : (
                          <label className="trainer-field trainer-field--wide">
                            <span>Fichier PDF, JPEG ou PNG (5 Mo max)</span>
                            <input
                              name="file"
                              type="file"
                              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                              onChange={selectResourceFile}
                              aria-invalid={Boolean(resourceErrors.file)}
                            />
                            {resourceErrors.file ? <em>{resourceErrors.file}</em> : null}
                          </label>
                        )}
                        <label className="trainer-field">
                          <span>Ordre</span>
                          <input
                            name="order"
                            type="number"
                            min="1"
                            value={resourceForm.values.order}
                            onChange={updateResourceField}
                            aria-invalid={Boolean(resourceErrors.order)}
                          />
                          {resourceErrors.order ? <em>{resourceErrors.order}</em> : null}
                        </label>
                      </div>
                      <div className="trainer-form__footer">
                        <button
                          className="trainer-button trainer-button--primary"
                          type="submit"
                          disabled={feedback.pending}
                        >
                          {feedback.pending ? "Envoi…" : "Enregistrer la ressource"}
                        </button>
                        <button
                          className="trainer-button trainer-button--ghost"
                          onClick={() => setResourceForm(null)}
                          type="button"
                        >
                          Annuler
                        </button>
                      </div>
                    </form>
                  ) : null}
                </article>
              );
            })}
          </div>
        ) : null}
      </section>
    </div>
  );
}
