import { ApiError, instance, toApiError } from "../client.js";

function isRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function normalizeId(value) {
  return value?.id || value?._id || null;
}

function authConfig(token, signal, extra = {}) {
  if (!token) {
    throw new ApiError("Vous devez être connecté pour continuer.", 401);
  }

  return {
    headers: { Authorization: `Bearer ${token}`, ...extra.headers },
    signal,
    ...extra,
  };
}

function requireRecord(value, message) {
  if (!isRecord(value)) {
    throw new ApiError(message);
  }
  return value;
}

function normalizeCourse(course) {
  const record = requireRecord(course, "Le serveur a renvoyé un cours invalide.");
  const id = normalizeId(record);

  if (!id) {
    throw new ApiError("Le serveur a renvoyé un cours invalide.");
  }

  return {
    ...record,
    id,
    _id: record._id || id,
    objectives: Array.isArray(record.objectives) ? record.objectives : [],
  };
}

function normalizeModule(module) {
  const record = requireRecord(module, "Le module renvoyé par le serveur est invalide.");
  const id = normalizeId(record);

  if (!id) {
    throw new ApiError("Le module renvoyé par le serveur est invalide.");
  }

  return {
    ...record,
    id,
    _id: record._id || id,
    resources: Array.isArray(record.resources)
      ? record.resources.map(normalizeResource)
      : [],
  };
}

function normalizeResource(resource) {
  const record = requireRecord(resource, "La ressource renvoyée par le serveur est invalide.");
  const id = normalizeId(record);

  if (!id) {
    throw new ApiError("La ressource renvoyée par le serveur est invalide.");
  }

  return { ...record, id, _id: record._id || id };
}

function normalizeEnrollment(enrollment) {
  const record = requireRecord(enrollment, "L’inscription renvoyée par le serveur est invalide.");
  const learner = isRecord(record.learner) ? record.learner : {};

  return {
    ...record,
    id: normalizeId(record),
    learner: {
      id: normalizeId(learner) || null,
      name: learner.name || "Apprenant",
      email: learner.email || "",
    },
  };
}

function coursePayload(values) {
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    objectives: values.objectives,
    level: values.level,
    category: values.category.trim(),
    estimatedDuration: Number(values.estimatedDuration),
  };
}

function modulePayload(values) {
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    order: Number(values.order),
    estimatedDuration: Number(values.estimatedDuration),
    ...(values.status ? { status: values.status } : {}),
  };
}

// GET /api/trainer/courses — only courses owned by the certified trainer.
export async function getTrainerCourses(token, status, signal) {
  try {
    const params = status && status !== "all" ? { status } : {};
    const response = await instance.get("/trainer/courses", {
      params,
      ...authConfig(token, signal),
    });
    const data = response?.data?.data;

    if (!Array.isArray(data)) {
      throw new ApiError("La liste des cours du formateur est invalide.");
    }

    return data.map(normalizeCourse);
  } catch (error) {
    throw toApiError(error, "Impossible de charger vos cours.");
  }
}

// POST /api/courses — the server assigns the trainer and the draft status.
export async function createCourse(token, values, signal) {
  try {
    const response = await instance.post(
      "/courses",
      coursePayload(values),
      authConfig(token, signal),
    );
    const course = response?.data?.data;

    return {
      course: normalizeCourse(course),
      message: response?.data?.message || "Cours créé par le serveur.",
    };
  } catch (error) {
    throw toApiError(error, "Impossible de créer ce cours.");
  }
}

// PUT /api/courses/:id — ownership is checked by the server.
export async function updateCourse(token, courseId, values, signal) {
  try {
    const response = await instance.put(
      `/courses/${encodeURIComponent(courseId)}`,
      coursePayload(values),
      authConfig(token, signal),
    );

    return {
      course: normalizeCourse(response?.data?.data),
      message: response?.data?.message || "Cours mis à jour par le serveur.",
    };
  } catch (error) {
    throw toApiError(error, "Impossible de modifier ce cours.");
  }
}

// PATCH /api/courses/:id/:status — no body; the server checks ownership.
export async function changeCourseStatus(token, courseId, status, signal) {
  if (!["published", "draft", "archived"].includes(status)) {
    throw new ApiError("Statut de cours non pris en charge.");
  }

  try {
    const response = await instance.patch(
      `/courses/${encodeURIComponent(courseId)}/${status}`,
      undefined,
      authConfig(token, signal),
    );

    return {
      course: normalizeCourse(response?.data?.data),
      message: response?.data?.message || "Statut mis à jour par le serveur.",
    };
  } catch (error) {
    throw toApiError(error, "Impossible de modifier le statut du cours.");
  }
}

// GET /api/trainer/courses/:courseId/builder — ownership-checked studio payload.
export async function getCourseBuilder(token, courseId, signal) {
  try {
    const response = await instance.get(
      `/trainer/courses/${encodeURIComponent(courseId)}/builder`,
      authConfig(token, signal),
    );
    const data = response?.data?.data;

    if (
      !isRecord(data) ||
      !isRecord(data.course) ||
      !Array.isArray(data.modules)
    ) {
      throw new ApiError("Le programme renvoyé par le serveur est invalide.");
    }

    return {
      ...data,
      course: normalizeCourse(data.course),
      modules: data.modules.map(normalizeModule),
    };
  } catch (error) {
    throw toApiError(error, "Impossible de charger le programme du cours.");
  }
}

export async function createModule(token, courseId, values, signal) {
  try {
    const response = await instance.post(
      `/courses/${encodeURIComponent(courseId)}/modules`,
      modulePayload(values),
      authConfig(token, signal),
    );

    return {
      module: normalizeModule(response?.data?.data),
      message: response?.data?.message || "Module créé par le serveur.",
    };
  } catch (error) {
    throw toApiError(error, "Impossible de créer ce module.");
  }
}

export async function updateModule(token, moduleId, values, signal) {
  try {
    const response = await instance.put(
      `/courses/modules/${encodeURIComponent(moduleId)}`,
      modulePayload(values),
      authConfig(token, signal),
    );

    return {
      module: normalizeModule(response?.data?.data),
      message: response?.data?.message || "Module mis à jour par le serveur.",
    };
  } catch (error) {
    throw toApiError(error, "Impossible de modifier ce module.");
  }
}

export async function deleteModule(token, moduleId, signal) {
  try {
    const response = await instance.delete(
      `/courses/modules/${encodeURIComponent(moduleId)}`,
      authConfig(token, signal),
    );

    if (!response?.data?.message) {
      throw new ApiError("Le serveur n'a pas confirmé la suppression du module.");
    }

    return response.data.message;
  } catch (error) {
    throw toApiError(error, "Impossible de supprimer ce module.");
  }
}

export async function createResource(token, moduleId, values, signal) {
  try {
    const response = await instance.post(
      `/modules/${encodeURIComponent(moduleId)}/resources`,
      {
        type: values.type,
        url: values.url.trim(),
        order: Number(values.order),
      },
      authConfig(token, signal),
    );

    return {
      resource: normalizeResource(response?.data?.data),
      message: response?.data?.message || "Ressource créée par le serveur.",
    };
  } catch (error) {
    throw toApiError(error, "Impossible d'ajouter cette ressource.");
  }
}

// multipart/form-data: never set Content-Type manually; axios adds the boundary.
// The backend expects exactly `file` and a numeric `order` field.
export async function uploadResourceFile(token, moduleId, file, order, signal) {
  const formData = new FormData();
  formData.append("file", file, file.name);
  formData.append("order", String(order));

  try {
    const response = await instance.post(
      `/modules/${encodeURIComponent(moduleId)}/resources/upload`,
      formData,
      authConfig(token, signal),
    );

    return {
      resource: normalizeResource(response?.data?.data),
      message: response?.data?.message || "Fichier envoyé par le serveur.",
    };
  } catch (error) {
    throw toApiError(error, "Impossible d'envoyer ce fichier.");
  }
}

export async function deleteResource(token, moduleId, resourceId, signal) {
  try {
    const response = await instance.delete(
      `/modules/${encodeURIComponent(moduleId)}/resources/${encodeURIComponent(resourceId)}`,
      authConfig(token, signal),
    );

    if (!response?.data?.message) {
      throw new ApiError("Le serveur n'a pas confirmé la suppression.");
    }

    return response.data.message;
  } catch (error) {
    throw toApiError(error, "Impossible de supprimer cette ressource.");
  }
}

// GET /api/trainer/courses/:courseId/learners — active/completed enrollments.
export async function getCourseLearners(token, courseId, signal) {
  try {
    const response = await instance.get(
      `/trainer/courses/${encodeURIComponent(courseId)}/learners`,
      authConfig(token, signal),
    );
    const data = response?.data?.data;

    if (!Array.isArray(data)) {
      throw new ApiError("La liste des apprenants est invalide.");
    }

    return data.map(normalizeEnrollment);
  } catch (error) {
    throw toApiError(error, "Impossible de charger les apprenants du cours.");
  }
}

export async function getLearnerProgress(token, courseId, learnerId, signal) {
  try {
    const response = await instance.get(
      `/trainer/courses/${encodeURIComponent(courseId)}/learners/${encodeURIComponent(learnerId)}/progress`,
      authConfig(token, signal),
    );
    const data = response?.data?.data;

    if (
      !isRecord(data) ||
      !isRecord(data.course) ||
      !isRecord(data.enrollment) ||
      !isRecord(data.modules) ||
      !isRecord(data.resources)
    ) {
      throw new ApiError("La progression renvoyée par le serveur est invalide.");
    }

    return data;
  } catch (error) {
    throw toApiError(error, "Impossible de charger cette progression.");
  }
}
