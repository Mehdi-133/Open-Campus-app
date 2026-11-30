import { Navigate, Route, Routes } from "react-router-dom";
import { AdminLayout } from "../components/layout/AdminLayout.jsx";
import { LearnerLayout } from "../components/layout/LearnerLayout.jsx";
import { PublicLayout } from "../components/layout/PublicLayout.jsx";
import { TrainerLayout } from "../components/layout/TrainerLayout.jsx";
import { CatalogueScreen } from "../pages/CatalogueScreen.jsx";
import { CourseDetailScreen } from "../pages/CourseDetailScreen.jsx";
import { ForbiddenPage } from "../pages/ForbiddenPage.jsx";
import { LearnRedirectScreen } from "../pages/LearnRedirectScreen.jsx";
import { LoginPage } from "../pages/LoginPage.jsx";
import { ModulePlayerScreen } from "../pages/ModulePlayerScreen.jsx";
import { NotFoundPage } from "../pages/NotFoundPage.jsx";
import { TrainerBuilderScreen } from "../pages/TrainerBuilderScreen.jsx";
import { TrainerCoursesScreen } from "../pages/TrainerCoursesScreen.jsx";
import { TrainerLearnersScreen } from "../pages/TrainerLearnersScreen.jsx";
import { ProtectedRoute } from "./ProtectedRoute.jsx";
import { RoleGuard } from "./RoleGuard.jsx";
import {
  AdminCoursesScreen,
  AdminOverviewScreen,
  AdminUsersScreen,
  LearnerDashboardScreen,
  LearnerMyCoursesScreen,
  LearnerProfileScreen,
} from "./screens.jsx";

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/403" element={<ForbiddenPage />} />

      <Route element={<PublicLayout />}>
        <Route path="/courses" element={<CatalogueScreen />} />
        <Route path="/courses/:courseId" element={<CourseDetailScreen />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<RoleGuard allowedRoles={["learner"]} />}>
          <Route element={<LearnerLayout />}>
            <Route path="/dashboard" element={<LearnerDashboardScreen />} />
            <Route path="/learner/courses" element={<LearnerMyCoursesScreen />} />
            <Route path="/learner/profile" element={<LearnerProfileScreen />} />
            <Route path="/learn/:courseId" element={<LearnRedirectScreen />} />
            <Route
              path="/learn/:courseId/modules/:moduleId"
              element={<ModulePlayerScreen />}
            />
          </Route>
        </Route>

        <Route element={<RoleGuard allowedRoles={["admin"]} />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminOverviewScreen />} />
            <Route path="/admin/users" element={<AdminUsersScreen />} />
            <Route path="/admin/courses" element={<AdminCoursesScreen />} />
          </Route>
        </Route>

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
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
