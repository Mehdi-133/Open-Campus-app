import { useState } from "react";
import { useParams } from "react-router-dom";
import { LearnerProgressPage } from "../../../components/trainer/LearnerProgressPage.jsx";
import { useAuth } from "../../../hooks/useAuth.js";
import {
  useCourseLearners,
  useLearnerProgress,
} from "../../../hooks/useTrainer.js";

export function TrainerLearnersScreen() {
  const { courseId } = useParams();
  const { token } = useAuth();
  const [retryKey, setRetryKey] = useState(0);
  const [progressRetryKey, setProgressRetryKey] = useState(0);
  const [selectedId, setSelectedId] = useState(null);

  const learners = useCourseLearners(token, courseId, retryKey);
  const progress = useLearnerProgress(
    token,
    courseId,
    selectedId,
    progressRetryKey,
  );

  return (
    <LearnerProgressPage
      courseId={courseId}
      error={learners.error}
      learners={learners.data || []}
      loading={learners.status === "loading" || learners.status === "idle"}
      onRetry={() => setRetryKey((key) => key + 1)}
      onSelectLearner={setSelectedId}
      progress={progress.data}
      progressError={progress.error}
      progressLoading={progress.status === "loading"}
      progressRetry={() => setProgressRetryKey((key) => key + 1)}
      selectedId={selectedId}
    />
  );
}
