import { getCurrentUser, login } from "../../services/authService.js";
import {
  clearStoredToken,
  getStoredToken,
  storeToken,
} from "../../services/client.js";
import {
  sessionCleared,
  sessionFailed,
  sessionLoadingStarted,
  sessionRestored,
} from "./authSlice.js";

export const loginThunk = (credentials) => async (dispatch) => {
  dispatch(sessionLoadingStarted());

  try {
    const { token } = await login(credentials);
    const user = await getCurrentUser(token);
    storeToken(token);
    dispatch(sessionRestored({ token, user }));
    return user;
  } catch (error) {
    dispatch(sessionFailed(error?.message ?? "La connexion a échoué."));
    throw error;
  }
};

export const bootstrapSessionThunk = () => async (dispatch) => {
  const token = getStoredToken();

  if (!token) {
    dispatch(sessionCleared());
    return null;
  }

  dispatch(sessionLoadingStarted());

  try {
    const user = await getCurrentUser(token);
    dispatch(sessionRestored({ token, user }));
    return user;
  } catch (error) {
    if (error?.name === "CanceledError") return null;
    clearStoredToken();
    dispatch(sessionCleared());
    return null;
  }
};

export const logoutThunk = () => (dispatch) => {
  clearStoredToken();
  dispatch(sessionCleared());
};
