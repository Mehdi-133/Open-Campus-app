import { Navigate, Route } from "react-router-dom";
import { TrainerLayout } from "../../components/layout/TrainerLayout.jsx";
import { RoleGuard } from "../guards/RoleGuard.jsx";
import { TrainerBuilderScreen } from "./pages/TrainerBuilderScreen.jsx";
import { TrainerCoursesScreen } from "./pages/TrainerCoursesScreen.jsx";
import { TrainerLearnersScreen } from "./pages/TrainerLearnersScreen.jsx";

export function trainerRoutes() {
  return (
    <Route element={<RoleGuard allowedRoles={["trainer"]} />}>
      <Route
        path="/trainer"
        element={<Navigate to="/trainer/courses" replace />}
      />
      <Route element={<TrainerLayout />}>
        <Route path="/trainer/courses" element={<TrainerCoursesScreen />} />
        <Route
          path="/trainer/courses/:courseId/builder"
          element={<TrainerBuilderScreen />}
        />
        <Route
          path="/trainer/courses/:courseId/learners"
          element={<TrainerLearnersScreen />}
        />
      </Route>
    </Route>
  );
}
