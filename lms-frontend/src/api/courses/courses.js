import { ApiError, instance, toApiError } from "../client.js";

function isRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function normalizeCourse(course) {
  if (!isRecord(course) || !course._id) {
    throw new ApiError("Le serveur a renvoyé un cours invalide.");
  }

  return {
    ...course,
    id: course.id || course._id,
    // Mongo documents use `_id`; keeping it avoids breaking existing consumers.
    _id: course._id,
  };
}

function normalizeModule(module) {
  if (!isRecord(module) || !(module.id || module._id)) {
    throw new ApiError("Le programme renvoyé par le serveur est invalide.");
  }

  return {
    ...module,
    id: module.id || module._id,
    _id: module._id || module.id,
  };
}

// GET /api/courses — public catalogue. The server applies the filters so the
// browser never silently substitutes client-side data for an empty response.
export async function getCourses(filters = {}, signal) {
  const params = {};

  if (filters.keyword?.trim()) params.keyword = filters.keyword.trim();
  if (filters.category) params.category = filters.category;
  if (filters.level) params.level = filters.level;
  if (filters.sortBy && filters.sortBy !== "createdAt") {
    params.sortBy = filters.sortBy;
  }

  try {
    const response = await instance.get("/courses", { params, signal });
    const payload = response?.data;

    if (
      !isRecord(payload) ||
      !Array.isArray(payload.data) ||
      typeof payload.count !== "number"
    ) {
      throw new ApiError("La liste des cours renvoyée par le serveur est invalide.");
    }

    return payload.data.map(normalizeCourse);
  } catch (error) {
    throw toApiError(error, "Impossible de charger le catalogue.");
  }
}

// GET /api/courses/:courseId — published course with its ordered programme.
export async function getCourseById(courseId, signal) {
  try {
    const response = await instance.get(
      `/courses/${encodeURIComponent(courseId)}`,
      { signal },
    );
    const course = response?.data?.data;

    if (!isRecord(course) || !course._id) {
      throw new ApiError("Le détail du cours renvoyé par le serveur est invalide.");
    }

    const normalized = normalizeCourse(course);

    if (course.trainer && !isRecord(course.trainer)) {
      throw new ApiError("Les informations du formateur sont invalides.");
    }

    if (course.modules !== undefined && !Array.isArray(course.modules)) {
      throw new ApiError("Le programme du cours est invalide.");
    }

    return {
      ...normalized,
      modules: Array.isArray(course.modules) ? course.modules.map(normalizeModule) : [],
    };
  } catch (error) {
    throw toApiError(error, "Impossible de charger ce cours.");
  }
}
