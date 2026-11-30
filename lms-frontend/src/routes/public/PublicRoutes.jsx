import { Route } from "react-router-dom";
import { PublicLayout } from "../../components/layout/PublicLayout.jsx";
import { CatalogueScreen } from "./pages/CatalogueScreen.jsx";
import { CourseDetailScreen } from "./pages/CourseDetailScreen.jsx";

export function publicRoutes() {
  return (
    <Route element={<PublicLayout />}>
      <Route path="/courses" element={<CatalogueScreen />} />
      <Route path="/courses/:courseId" element={<CourseDetailScreen />} />
    </Route>
  );
}
