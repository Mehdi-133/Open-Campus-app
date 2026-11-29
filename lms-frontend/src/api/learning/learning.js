import { ApiError, instance, toApiError } from "../client.js";

function isRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function authConfig(token, signal) {
  if (!token) {
    throw new ApiError("Vous devez être connecté pour continuer.", 401);
  }

  return {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  };
}

function normalizeId(value) {
  return value?.id || value?._id || null;
}

// POST /api/courses/:courseId/enroll — no body, server checks publication and
// rejects duplicates with 409. The UI only reports success after this resolves.
export async function enrollInCourse(token, courseId, signal) {
  try {
    const response = await instance.post(
      `/courses/${encodeURIComponent(courseId)}/enroll`,
      undefined,
      authConfig(token, signal),
    );
    const enrollment = response?.data?.enrollment;

    if (!isRecord(enrollment)) {
      throw new ApiError("Le serveur n'a pas confirmé l'inscription.");
    }

    return enrollment;
  } catch (error) {
    throw toApiError(error, "Impossible de vous inscrire à ce cours.");
  }
}

// GET /api/courses/:courseId/resume — first unfinished published module.
export async function getCourseResume(token, courseId, signal) {
  try {
    const response = await instance.get(
      `/courses/${encodeURIComponent(courseId)}/resume`,
      authConfig(token, signal),
    );
    const data = response?.data?.data;

    if (!isRecord(data)) {
      throw new ApiError("La reprise du cours renvoyée par le serveur est invalide.");
    }

    return data;
  } catch (error) {
    throw toApiError(error, "Impossible de reprendre ce cours.");
  }
}

// GET /api/courses/:courseId/my-learning — module locks are computed server-side.
export async function getMyLearning(token, courseId, signal) {
  try {
    const response = await instance.get(
      `/courses/${encodeURIComponent(courseId)}/my-learning`,
      authConfig(token, signal),
    );
    const data = response?.data?.data;

    if (
      !isRecord(data) ||
      !Array.isArray(data.modules) ||
      !isRecord(data.progress)
    ) {
      throw new ApiError("La progression renvoyée par le serveur est invalide.");
    }

    const modules = data.modules.map((module) => {
      if (!isRecord(module) || !Array.isArray(module.resources)) {
        throw new ApiError("Le parcours renvoyé par le serveur est invalide.");
      }

      return {
        ...module,
        id: normalizeId(module),
        resources: module.resources.map((resource) => {
          if (!isRecord(resource) || !normalizeId(resource)) {
            throw new ApiError("Une ressource renvoyée par le serveur est invalide.");
          }

          return { ...resource, id: normalizeId(resource) };
        }),
      };
    });

    return { ...data, modules };
  } catch (error) {
    throw toApiError(error, "Impossible de charger votre parcours.");
  }
}

// POST /api/modules/:resourceId/consult — the path prefix is misleading in the
// backend contract: the parameter is a resource ID, not a module ID.
export async function markResourceAsConsulted(token, resourceId, signal) {
  try {
    const response = await instance.post(
      `/modules/${encodeURIComponent(resourceId)}/consult`,
      undefined,
      authConfig(token, signal),
    );

    // 200 (already consulted) and 201 (new) both confirm the server state.
    if (!isRecord(response?.data)) {
      throw new ApiError("Le serveur n'a pas confirmé la consultation.");
    }

    return response.data;
  } catch (error) {
    throw toApiError(error, "Impossible d'enregistrer cette consultation.");
  }
}

// POST /api/modules/:moduleId/complete — backend re-checks resources, previous
// module and any required quiz before accepting the completion.
export async function completeModule(token, moduleId, signal) {
  try {
    const response = await instance.post(
      `/modules/${encodeURIComponent(moduleId)}/complete`,
      undefined,
      authConfig(token, signal),
    );

    if (!isRecord(response?.data)) {
      throw new ApiError("Le serveur n'a pas confirmé la fin du module.");
    }

    return response.data;
  } catch (error) {
    throw toApiError(error, "Impossible de terminer ce module.");
  }
}
