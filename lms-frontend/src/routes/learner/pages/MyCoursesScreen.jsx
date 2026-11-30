import { useOutletContext } from "react-router-dom";
import { MyCoursesPage } from "../../../components/learning/MyCoursesPage.jsx";

export function MyCoursesScreen() {
  const { coursesError, coursesStatus, enrollments, loadCourses } =
    useOutletContext();

  return (
    <MyCoursesPage
      coursesError={coursesError}
      coursesStatus={coursesStatus}
      enrollments={enrollments}
      onLoadCourses={loadCourses}
    />
  );
}
