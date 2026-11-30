import { Route } from "react-router-dom";
import { AdminLayout } from "../../components/layout/AdminLayout.jsx";
import { RoleGuard } from "../guards/RoleGuard.jsx";
import { CoursesScreen } from "./pages/CoursesScreen.jsx";
import { OverviewScreen } from "./pages/OverviewScreen.jsx";
import { UsersScreen } from "./pages/UsersScreen.jsx";

export function adminRoutes() {
  return (
    <Route element={<RoleGuard allowedRoles={["admin"]} />}>
      <Route element={<AdminLayout />}>
        <Route path="/admin" element={<OverviewScreen />} />
        <Route path="/admin/users" element={<UsersScreen />} />
        <Route path="/admin/courses" element={<CoursesScreen />} />
      </Route>
    </Route>
  );
}
