import { Navigate, Route } from "react-router-dom";
import { LoginPage } from "./pages/LoginPage.jsx";

export function authRoutes() {
  return (
    <>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
    </>
  );
}
