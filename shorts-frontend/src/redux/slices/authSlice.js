import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authAPI } from "../../api";
import { getApiErrorMessage } from "../../utils/apiError";

const storedToken = localStorage.getItem("token");

export const loadUser = createAsyncThunk("auth/loadUser", async (_, { rejectWithValue }) => {
  try {
    const res = await authAPI.me();
    return res.data.user;
  } catch (err) {
    localStorage.removeItem("token");
    return rejectWithValue(getApiErrorMessage(err, "Session expired"));
  }
});

export const registerUser = createAsyncThunk("auth/register", async (data, { rejectWithValue }) => {
  try {
    const res = await authAPI.register(data);
    localStorage.setItem("token", res.data.token);
    return res.data.user;
  } catch (err) {
    return rejectWithValue(getApiErrorMessage(err, "Registration failed"));
  }
});

export const loginUser = createAsyncThunk("auth/login", async (data, { rejectWithValue }) => {
  try {
    const res = await authAPI.login(data);
    localStorage.setItem("token", res.data.token);
    return res.data.user;
  } catch (err) {
    return rejectWithValue(getApiErrorMessage(err, "Login failed"));
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    isAuthenticated: false,
    loading: !!storedToken,
    error: null,
  },
  reducers: {
    logout(state) {
      state.user = null;
      state.isAuthenticated = false;
      localStorage.removeItem("token");
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadUser.pending, (state) => { state.loading = true; })
      .addCase(loadUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loadUser.rejected, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
      });

    const authPending = (state) => { state.loading = true; state.error = null; };
    const authFulfilled = (state, action) => {
      state.loading = false;
      state.user = action.payload;
      state.isAuthenticated = true;
    };
    const authRejected = (state, action) => {
      state.loading = false;
      state.error = action.payload;
    };

    builder
      .addCase(registerUser.pending, authPending)
      .addCase(registerUser.fulfilled, authFulfilled)
      .addCase(registerUser.rejected, authRejected)
      .addCase(loginUser.pending, authPending)
      .addCase(loginUser.fulfilled, authFulfilled)
      .addCase(loginUser.rejected, authRejected);
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
