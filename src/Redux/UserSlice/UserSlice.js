import { createSlice } from "@reduxjs/toolkit";
// import { decryptData, encryptData } from "../../utils/index";

const UserSlice = createSlice({
  name: "user",
  initialState: {
    // token: null,
    isAuthenticated: false, // UI hint only, the real session is the httpOnly cookie
    // refreshToken: null,
    user: null,
    loggedInRole: "",
    userStation: null,
    currentUser: null,
    userDocument: null,
    loading: false,
    verifyLoading: false,
    authLoading: true,
    error: null,
  },
  reducers: {
    handleLoadingUserData: (state) => {
      state.loading = true;
    },
    handleAuthLoading: (state, action) => {
      state.authLoading = action.payload;
    },
    handleVerifyLoading: (state, action) => {
      state.verifyLoading = action.payload;
    },
    // handleSetToken: (state, action) => {
    //   const { token } = action.payload;
    //   state.token = token;
    //   // state.refreshToken = refreshToken;
    //   state.loading = false;
    // },
    handleSetAuthenticated: (state, action) => {
      state.isAuthenticated = action.payload;
      state.loading = false;
    },
    SetLoggedInRole: (state, action) => {
      const { loggedInRole, userStation } = action.payload;
      state.loggedInRole = loggedInRole;
      state.userStation = userStation;
    },
    handleSignIn: (state, action) => {
      // const encryptedUser = encryptData(action.payload);
      state.user = action.payload;
      state.loading = false;
    },
    handleCurrentUser: (state, action) => {
      // const decryptedUser = decryptData(action.payload);
      state.currentUser = action.payload;
      state.loading = false;
    },
    addCurrentUser: (state, action) => {
      state.currentUser = action.payload;
      state.loading = false;
    },
    updateCurrentUser: (state, action) => {
      const { firstName, lastName, email, altContact } = action.payload;
      state.currentUser = {
        ...state.currentUser,
        firstName,
        lastName,
        email,
        altContact,
      };
    },
    addUserDocument: (state, action) => {
      state.userDocument = action.payload;
    },
    removeUserDocument: (state) => {
      state.userDocument = null;
    },
    handleLoadingUserDataFalse: (state) => {
      state.loading = false;
    },
    handleSignOut: (state) => {
      // state.token = null;
      state.isAuthenticated = false;
      state.user = null;
      state.currentUser = null;
      state.loggedInRole = "";
      state.userStation = null;
      state.loading = false;
      state.error = null;
    },
  },
});

export const {
  handleLoadingUserData,
  SetLoggedInRole,
  // handleSetToken,
  handleSetAuthenticated,
  handleSignIn,
  handleCurrentUser,
  addCurrentUser,
  updateCurrentUser,
  handleLoadingUserDataFalse,
  addUserDocument,
  removeUserDocument,
  handleSignOut,
  handleVerifyLoading,
  handleAuthLoading,
} = UserSlice.actions;

export default UserSlice.reducer;
