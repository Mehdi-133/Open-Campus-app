import { LearnerProfilePage } from "../../../components/learner/LearnerProfilePage.jsx";
import { useAuth } from "../../../hooks/useAuth.js";

export function ProfileScreen() {
  const { user } = useAuth();

  return <LearnerProfilePage user={user} />;
}
