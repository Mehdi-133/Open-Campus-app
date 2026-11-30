import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import { AppShell } from "./AppShell.jsx";
import { TRAINER_NAVIGATION } from "./navigation.js";

const PATHS = {
  courses: "/trainer/courses",
};

export function TrainerLayout() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  function navigateTo(viewId) {
    navigate(PATHS[viewId] || PATHS.courses);
  }

  function handleLogout() {
    logout();
    navigate("/login", { replace: true, state: null });
  }

  return (
    <AppShell
      activeView="courses"
      navigation={TRAINER_NAVIGATION}
      onLogout={handleLogout}
      onNavigate={navigateTo}
      roleLabel="Formateur"
      user={user}
    >
      <Outlet context={{ navigateTo, token }} />
    </AppShell>
  );
}
