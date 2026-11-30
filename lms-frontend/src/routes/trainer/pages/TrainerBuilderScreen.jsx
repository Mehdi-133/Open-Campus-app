import { useState } from "react";
import { useParams } from "react-router-dom";
import {
  createModule,
  createResource,
  deleteModule,
  deleteResource,
  updateModule,
  uploadResourceFile,
} from "../../../services/trainerService.js";
import { CourseBuilder } from "../../../components/trainer/CourseBuilder.jsx";
import { useAuth } from "../../../hooks/useAuth.js";
import { useCourseBuilder } from "../../../hooks/useTrainer.js";

const NO_FEEDBACK = { pending: false, message: "", error: "" };

export function TrainerBuilderScreen() {
  const { courseId } = useParams();
  const { token } = useAuth();
  const [retryKey, setRetryKey] = useState(0);
  const [feedback, setFeedback] = useState(NO_FEEDBACK);
  const { data, error, status } = useCourseBuilder(token, courseId, retryKey);

  async function runMutation(request) {
    setFeedback({ pending: true, message: "", error: "" });

    try {
      const result = await request();
      setFeedback({
        pending: false,
        message: result?.message || "Modification enregistrée par le serveur.",
        error: "",
      });
      setRetryKey((key) => key + 1);
      return result;
    } catch (requestError) {
      setFeedback({
        pending: false,
        message: "",
        error: requestError?.message || "La demande n’a pas pu être effectuée.",
      });
      throw requestError;
    }
  }

  const saveModule = (payload, moduleId) =>
    runMutation(() =>
      moduleId
        ? updateModule(token, moduleId, payload)
        : createModule(token, courseId, payload),
    );

  const deleteModuleRequest = (moduleId) =>
    runMutation(async () => {
      const message = await deleteModule(token, moduleId);
      return { message };
    });

  const saveResource = (moduleId, values, file) =>
    runMutation(() =>
      file
        ? uploadResourceFile(token, moduleId, file, values.order)
        : createResource(token, moduleId, values),
    );

  const deleteResourceRequest = (moduleId, resourceId) =>
    runMutation(async () => {
      const message = await deleteResource(token, moduleId, resourceId);
      return { message };
    });

  return (
    <CourseBuilder
      builder={data}
      error={error}
      feedback={feedback}
      loading={status === "loading" || status === "idle"}
      onDeleteModule={deleteModuleRequest}
      onDeleteResource={deleteResourceRequest}
      onRetry={() => setRetryKey((key) => key + 1)}
      onSaveModule={saveModule}
      onSaveResource={saveResource}
    />
  );
}
