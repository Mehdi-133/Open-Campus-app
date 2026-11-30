import { useOutletContext } from "react-router-dom";
import { UsersPage } from "../../../components/users/UsersPage.jsx";

export function UsersScreen() {
  const { createUser, loadUsers, updateUser } = useOutletContext();

  return (
    <UsersPage
      onCreateUser={createUser}
      onLoadUsers={loadUsers}
      onUpdateUser={updateUser}
    />
  );
}
