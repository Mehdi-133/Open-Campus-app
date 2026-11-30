import { Route } from "react-router-dom";
import { LearnerLayout } from "../../components/layout/LearnerLayout.jsx";
import { RoleGuard } from "../guards/RoleGuard.jsx";
import { DashboardScreen } from "./pages/DashboardScreen.jsx";
import { LearnRedirectScreen } from "./pages/LearnRedirectScreen.jsx";
import { ModulePlayerScreen } from "./pages/ModulePlayerScreen.jsx";
import { MyCoursesScreen } from "./pages/MyCoursesScreen.jsx";
import { ProfileScreen } from "./pages/ProfileScreen.jsx";

export function learnerRoutes() {
  return (
    <Route element={<RoleGuard allowedRoles={["learner"]} />}>
      <Route element={<LearnerLayout />}>
        <Route path="/dashboard" element={<DashboardScreen />} />
        <Route path="/learner/courses" element={<MyCoursesScreen />} />
        <Route path="/learner/profile" element={<ProfileScreen />} />
        <Route path="/learn/:courseId" element={<LearnRedirectScreen />} />
        <Route
          path="/learn/:courseId/modules/:moduleId"
          element={<ModulePlayerScreen />}
        />
      </Route>
    </Route>
  );
}
