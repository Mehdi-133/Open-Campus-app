import { useCallback } from "react";
import { getCourseById, getCourses } from "../services/coursesService.js";
import {
  getCourseResume,
  getMyLearning,
} from "../services/learningService.js";
import { getMyEnrollments } from "../services/enrollmentsService.js";
import { useFetch } from "./useFetch.js";

// Each hook memoizes its request so useFetch can depend on one stable function
// instead of a changing object. Changing a filter/param creates a new request
// and therefore a new effect run with its own AbortController.
export function useCatalogue(filters, retryKey = 0) {
  const { keyword, category, level, sortBy } = filters;
  const request = useCallback(
    (signal) => getCourses({ keyword, category, level, sortBy }, signal),
    [keyword, category, level, sortBy],
  );

  return useFetch(request, { retryKey });
}

export function useCourseDetail(courseId, retryKey = 0) {
  const request = useCallback(
    (signal) => getCourseById(courseId, signal),
    [courseId],
  );

  return useFetch(request, { retryKey });
}

export function useEnrollmentState(token, courseId, retryKey = 0) {
  const request = useCallback(
    (signal) => getMyEnrollments(token, signal),
    [token],
  );

  return useFetch(request, {
    enabled: Boolean(token && courseId),
    retryKey,
  });
}

export function useMyLearning(token, courseId, retryKey = 0) {
  const request = useCallback(
    (signal) => getMyLearning(token, courseId, signal),
    [token, courseId],
  );

  return useFetch(request, {
    enabled: Boolean(token && courseId),
    retryKey,
  });
}

export function useCourseResume(token, courseId, retryKey = 0) {
  const request = useCallback(
    (signal) => getCourseResume(token, courseId, signal),
    [token, courseId],
  );

  return useFetch(request, {
    enabled: Boolean(token && courseId),
    retryKey,
  });
}
