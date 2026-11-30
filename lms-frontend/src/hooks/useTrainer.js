import { useCallback } from "react";
import {
  getCourseBuilder,
  getCourseLearners,
  getLearnerProgress,
  getTrainerCourses,
} from "../services/trainerService.js";
import { useFetch } from "./useFetch.js";

function useTrainerRequest(request, enabled, retryKey) {
  return useFetch(request, { enabled, retryKey });
}

// The studio reads only routes certified by the current trainer token. Each
// hook memoizes one request function so useFetch has an exact dependency list.
export function useTrainerCourses(token, status, retryKey = 0) {
  const request = useCallback(
    (signal) => getTrainerCourses(token, status, signal),
    [token, status],
  );

  return useTrainerRequest(request, Boolean(token), retryKey);
}

export function useCourseBuilder(token, courseId, retryKey = 0) {
  const request = useCallback(
    (signal) => getCourseBuilder(token, courseId, signal),
    [token, courseId],
  );

  return useTrainerRequest(request, Boolean(token && courseId), retryKey);
}

export function useCourseLearners(token, courseId, retryKey = 0) {
  const request = useCallback(
    (signal) => getCourseLearners(token, courseId, signal),
    [token, courseId],
  );

  return useTrainerRequest(request, Boolean(token && courseId), retryKey);
}

export function useLearnerProgress(token, courseId, learnerId, retryKey = 0) {
  const request = useCallback(
    (signal) => getLearnerProgress(token, courseId, learnerId, signal),
    [token, courseId, learnerId],
  );

  return useTrainerRequest(
    request,
    Boolean(token && courseId && learnerId),
    retryKey,
  );
}
