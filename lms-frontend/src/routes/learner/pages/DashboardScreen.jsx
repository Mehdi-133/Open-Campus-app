import { useOutletContext } from "react-router-dom";
import { LearnerDashboard } from "../../../components/learner/LearnerDashboard.jsx";
import { useAuth } from "../../../hooks/useAuth.js";

export function DashboardScreen() {
  const {
    coursesError,
    coursesStatus,
    enrollments,
    exploreCatalogue,
    loadCourses,
    navigateTo,
    openCourse,
  } = useOutletContext();
  const { user } = useAuth();

  return (
    <LearnerDashboard
      coursesError={coursesError}
      coursesStatus={coursesStatus}
      enrollments={enrollments}
      onExplore={exploreCatalogue}
      onLoadCourses={loadCourses}
      onNavigate={navigateTo}
      onOpenCourse={openCourse}
      user={user}
    />
  );
}
