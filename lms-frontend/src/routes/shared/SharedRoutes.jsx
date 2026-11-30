import { Route } from "react-router-dom";
import { ForbiddenPage } from "./pages/ForbiddenPage.jsx";
import { NotFoundPage } from "./pages/NotFoundPage.jsx";

export function sharedRoutes() {
  return (
    <>
      <Route path="/403" element={<ForbiddenPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </>
  );
}
