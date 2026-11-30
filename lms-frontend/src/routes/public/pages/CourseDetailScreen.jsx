import { useState } from "react";
import { useParams } from "react-router-dom";
import { CourseDetailPage } from "../../../components/catalogue/CourseDetailPage.jsx";
import { enrollInCourse } from "../../../services/learningService.js";
import { useAuth } from "../../../hooks/useAuth.js";
import { useCourseDetail, useEnrollmentState } from "../../../hooks/useBrief2.js";

function matchesCourse(enrollment, courseId) {
  const course = enrollment?.course;
  const enrolledCourseId = typeof course === "object" ? course?._id || course?.id : course;

  return Boolean(enrolledCourseId) && String(enrolledCourseId) === String(courseId);
}

export function CourseDetailScreen() {
  const { courseId } = useParams();
  const { isAuthenticated, token } = useAuth();
  const [detailRetry, setDetailRetry] = useState(0);
  const [enrollmentRetry, setEnrollmentRetry] = useState(0);
  const [action, setAction] = useState({ pending: false, error: "", message: "" });
  const detail = useCourseDetail(courseId, detailRetry);
  const enrollment = useEnrollmentState(token, courseId, enrollmentRetry);

  const record = enrollment.data?.find((item) => matchesCourse(item, courseId));
  const enrolled = Boolean(record);

  async function handleEnroll() {
    if (!token || !courseId || action.pending) return;

    setAction({ pending: true, error: "", message: "" });

    try {
      await enrollInCourse(token, courseId);
      setAction({
        pending: false,
        error: "",
        message: "Inscription confirmée par le serveur.",
      });
      setEnrollmentRetry((key) => key + 1);
    } catch (error) {
      // A duplicate enrollment is still server-confirmed: refresh the state
      // instead of reporting a false failure or a fabricated success.
      if (error?.status === 409) {
        setAction({
          pending: false,
          error: "",
          message: "Vous êtes déjà inscrit à ce cours.",
        });
        setEnrollmentRetry((key) => key + 1);
        return;
      }

      setAction({
        pending: false,
        error: error?.message || "L’inscription a échoué.",
        message: "",
      });
    }
  }

  return (
    <CourseDetailPage
      action={action}
      course={detail.data}
      enrollmentError={enrollment.error}
      enrollmentRecordStatus={record?.status}
      enrollmentStatus={enrollment.status}
      enrolled={enrolled}
      error={detail.error}
      isAuthenticated={isAuthenticated}
      onEnroll={handleEnroll}
      onRetry={() => setDetailRetry((key) => key + 1)}
      onRetryEnrollment={() => setEnrollmentRetry((key) => key + 1)}
      status={detail.status}
    />
  );
}
