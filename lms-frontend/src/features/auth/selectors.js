export const selectToken = (state) => state.auth.token;
export const selectUser = (state) => state.auth.user;
export const selectUserRole = (state) => state.auth.user?.role ?? null;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectAuthError = (state) => state.auth.error;

export const selectIsAuthenticated = (state) =>
  Boolean(state.auth.token && state.auth.user);
