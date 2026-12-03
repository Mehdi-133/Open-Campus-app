import { createSlice, nanoid } from "@reduxjs/toolkit";

const initialState = {
  sidebar: {
    collapsed: false,
    mobileOpen: false,
  },
  preferences: {
    density: "comfortable",
  },

  notifications: [],
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    notificationAdded: {
      reducer(state, action) {
        state.notifications.push(action.payload);
        if (state.notifications.length > 4) state.notifications.shift();
      },
      prepare({ message, type = "info" }) {
        return {
          payload: {
            id: nanoid(),
            type,
            message,
            createdAt: Date.now(),
          },
        };
      },
    },
    notificationDismissed(state, action) {
      state.notifications = state.notifications.filter(
        (notification) => notification.id !== action.payload,
      );
    },
    notificationsCleared(state) {
      state.notifications = [];
    },

    sidebarCollapsedToggled(state) {
      state.sidebar.collapsed = !state.sidebar.collapsed;
    },
    sidebarCollapsedSet(state, action) {
      state.sidebar.collapsed = Boolean(action.payload);
    },
    mobileNavOpened(state) {
      state.sidebar.mobileOpen = true;
    },
    mobileNavClosed(state) {
      state.sidebar.mobileOpen = false;
    },
    densityChanged(state, action) {
      state.preferences.density =
        action.payload === "compact" ? "compact" : "comfortable";
    },
  },
});

export const {
  notificationAdded,
  notificationDismissed,
  notificationsCleared,
  sidebarCollapsedToggled,
  sidebarCollapsedSet,
  mobileNavOpened,
  mobileNavClosed,
  densityChanged,
} = uiSlice.actions;

export default uiSlice.reducer;
