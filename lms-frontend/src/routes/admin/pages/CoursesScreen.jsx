import { useOutletContext } from "react-router-dom";
import { CoursesPage } from "../../../components/courses/CoursesPage.jsx";

export function CoursesScreen() {
  const { loadCourses } = useOutletContext();

  return <CoursesPage onLoadCourses={loadCourses} />;
}
