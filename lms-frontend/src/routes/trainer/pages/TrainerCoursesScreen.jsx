import { useState } from "react";
import { TrainerCoursesPage } from "../../../components/trainer/TrainerCoursesPage.jsx";
import {
  changeCourseStatus,
  createCourse,
  updateCourse,
} from "../../../services/trainerService.js";
import { useAuth } from "../../../hooks/useAuth.js";
import { useTrainerCourses } from "../../../hooks/useTrainer.js";

export function TrainerCoursesScreen() {
  const { token } = useAuth();
  const [statusFilter, setStatusFilter] = useState("all");
  const [retryKey, setRetryKey] = useState(0);
  const [pendingCourseId, setPendingCourseId] = useState(null);
  const [actionError, setActionError] = useState("");
  const { data, error, status } = useTrainerCourses(
    token,
    statusFilter,
    retryKey,
  );

  async function handleSave(payload, courseId) {
    setActionError("");

    const result = courseId
      ? await updateCourse(token, courseId, payload)
      : await createCourse(token, payload);

    setStatusFilter("all");
    setRetryKey((key) => key + 1);
    return result;
  }

  async function handleStatusChange(course, nextStatus) {
    setActionError("");
    setPendingCourseId(course.id);

    try {
      await changeCourseStatus(token, course.id, nextStatus);
      setRetryKey((key) => key + 1);
    } catch (requestError) {
      setActionError(
        requestError?.message || "Le statut du cours n’a pas pu être modifié.",
      );
    } finally {
      setPendingCourseId(null);
    }
  }

  return (
    <TrainerCoursesPage
      actionError={actionError}
      courses={data || []}
      error={error}
      loading={status === "loading" || status === "idle"}
      onRetry={() => setRetryKey((key) => key + 1)}
      onSave={handleSave}
      onStatusChange={handleStatusChange}
      pendingCourseId={pendingCourseId}
      statusFilter={statusFilter}
      onStatusFilterChange={setStatusFilter}
    />
  );
}
