import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  token: null,
  user: null,
  loading: true,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    sessionLoadingStarted(state) {
      state.loading = true;
      state.error = null;
    },
    sessionRestored(state, action) {
      state.token = action.payload?.token ?? null;
      state.user = action.payload?.user ?? null;
      state.loading = false;
      state.error = null;
    },
    sessionCleared(state) {
      state.token = null;
      state.user = null;
      state.loading = false;
      state.error = null;
    },
    sessionFailed(state, action) {
      state.error = action.payload;
      state.loading = false;
    },
  },
});

export const {
  sessionCleared,
  sessionFailed,
  sessionLoadingStarted,
  sessionRestored,
} = authSlice.actions;

export default authSlice.reducer;
