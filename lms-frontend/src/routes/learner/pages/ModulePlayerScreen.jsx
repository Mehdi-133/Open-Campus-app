import { useState } from "react";
import { useParams } from "react-router-dom";
import {
  completeModule,
  markResourceAsConsulted,
} from "../../../services/learningService.js";
import { ModulePlayer } from "../../../components/learning/ModulePlayer.jsx";
import { useAuth } from "../../../hooks/useAuth.js";
import { useMyLearning } from "../../../hooks/useBrief2.js";

const NO_CONSULTATION = { pendingId: null, error: "" };
const NO_COMPLETION = { pending: false, error: "", message: "" };

export function ModulePlayerScreen() {
  const { courseId, moduleId } = useParams();
  const { token } = useAuth();
  const [retryKey, setRetryKey] = useState(0);
  // Action feedback is keyed by the route param. Changing moduleId therefore
  // resets it during render, without a synchronous setState inside an effect.
  const [actions, setActions] = useState(() => ({
    moduleId,
    consultation: NO_CONSULTATION,
    completion: NO_COMPLETION,
  }));
  const { data, error, status } = useMyLearning(token, courseId, retryKey);

  const currentActions = actions.moduleId === moduleId ? actions : {
    consultation: NO_CONSULTATION,
    completion: NO_COMPLETION,
  };
  const { consultation, completion } = currentActions;

  function updateActions(patch) {
    setActions((current) => ({
      moduleId,
      consultation:
        current.moduleId === moduleId ? current.consultation : NO_CONSULTATION,
      completion:
        current.moduleId === moduleId ? current.completion : NO_COMPLETION,
      ...patch,
    }));
  }

  const modules = data?.modules || [];
  const activeIndex = modules.findIndex((module) => module.id === moduleId);
  const module = activeIndex >= 0 ? modules[activeIndex] : null;

  async function handleConsult(resourceId) {
    if (!token || consultation.pendingId) return;

    updateActions({ consultation: { pendingId: resourceId, error: "" } });

    try {
      await markResourceAsConsulted(token, resourceId);
      updateActions({ consultation: NO_CONSULTATION });
      setRetryKey((key) => key + 1);
    } catch (requestError) {
      updateActions({
        consultation: {
          pendingId: null,
          error:
            requestError?.message ||
            "La consultation n’a pas pu être enregistrée.",
        },
      });
    }
  }

  async function handleComplete() {
    if (!token || !module || module.status !== "available" || completion.pending) return;

    updateActions({
      completion: { pending: true, error: "", message: "" },
    });

    try {
      await completeModule(token, module.id);
      updateActions({
        completion: {
          pending: false,
          error: "",
          message: "Module terminé et enregistré par le serveur.",
        },
      });
      setRetryKey((key) => key + 1);
    } catch (requestError) {
      updateActions({
        completion: {
          pending: false,
          error:
            requestError?.message || "Le module n’a pas pu être terminé.",
          message: "",
        },
      });
    }
  }

  return (
    <ModulePlayer
      activeIndex={activeIndex}
      completion={completion}
      consultation={consultation}
      courseId={courseId}
      error={error}
      modules={modules}
      module={module}
      onComplete={handleComplete}
      onConsult={handleConsult}
      onRetry={() => setRetryKey((key) => key + 1)}
      progress={data?.progress}
      status={status}
    />
  );
}
