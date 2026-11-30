import { Route, Routes } from "react-router-dom";
import { adminRoutes } from "./admin/AdminRoutes.jsx";
import { authRoutes } from "./auth/AuthRoutes.jsx";
import { ProtectedRoute } from "./guards/ProtectedRoute.jsx";
import { learnerRoutes } from "./learner/LearnerRoutes.jsx";
import { publicRoutes } from "./public/PublicRoutes.jsx";
import { sharedRoutes } from "./shared/SharedRoutes.jsx";
import { trainerRoutes } from "./trainer/TrainerRoutes.jsx";

export function AppRouter() {
  return (
    <Routes>
      {authRoutes()}
      {publicRoutes()}
      <Route element={<ProtectedRoute />}>
        {learnerRoutes()}
        {adminRoutes()}
        {trainerRoutes()}
      </Route>
      {sharedRoutes()}
    </Routes>
  );
}
