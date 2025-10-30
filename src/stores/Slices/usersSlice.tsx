import { createSlice } from "@reduxjs/toolkit";
import { jwtDecode } from "jwt-decode";

const initialState = {
  token: null,
  user: null,
  refresh_token: null,
};

export const usersSlice = createSlice({
  name: "user",
  initialState: initialState,
  reducers: {
    loginData(state, { payload }) {
      state.user = payload?.user; // Ensure user is set
      state.token = payload?.access_token;
      const decoded = payload?.access_token
        ? jwtDecode(payload?.access_token)
        : null;
      if (decoded) {
        state.user = payload?.user; // Ensure user is set
        state.token = payload?.access_token;
        state.refresh_token = payload?.refresh_token;
      } else {
        state.user = null;
        state.token = null;
      }
    },
    userLogout(state) {
      state.user = null;
      state.token = null;
      state.refresh_token = null;
    },
  },
});

export const {
  loginData,
  userLogout,
} = usersSlice.actions;
export default usersSlice.reducer;
