import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  loginUserApi,
  registerUserApi,
  registerEmployerApi,
  logoutUserApi,
  fetchCurrentUserApi,
} from '../../api/authApi';
import {
  updateUserProfileApi,
  updateUserPreferencesApi,
} from '../../api/userApi';

/**
 * Restore the authenticated user session once from the HttpOnly cookie.
 * HTTP 401 is treated as an unauthenticated visitor without setting an error banner.
 */
export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_arg = {}, { rejectWithValue, signal }) => {
    try {
      const data = await fetchCurrentUserApi({ signal });
      return data.user || null;
    } catch (err) {
      if (err.name === 'AbortError') {
        return rejectWithValue({ message: 'Request was cancelled', aborted: true });
      }
      if (err.status === 401) {
        return rejectWithValue({ message: null, unauthenticated: true });
      }
      return rejectWithValue({ message: err.message || 'Failed to restore session.' });
    }
  },
  {
    condition: (_arg, { getState }) => {
      const { authChecked, sessionLoading } = getState().auth;
      return !authChecked && !sessionLoading;
    },
  }
);

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const data = await loginUserApi({ email, password });
      return data.user;
    } catch (err) {
      return rejectWithValue(err.message || 'Invalid email or password.');
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      const data = await registerUserApi({ name, email, password });
      return data.user;
    } catch (err) {
      return rejectWithValue(err.message || 'Registration failed.');
    }
  }
);

export const registerEmployer = createAsyncThunk(
  'auth/registerEmployer',
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      const data = await registerEmployerApi({ name, email, password });
      return data.user;
    } catch (err) {
      return rejectWithValue(err.message || 'Employer registration failed.');
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logoutUser',
  async (_arg = {}, { rejectWithValue }) => {
    try {
      await logoutUserApi();
      return true;
    } catch (err) {
      return rejectWithValue(err.message || 'Logout request failed.');
    }
  }
);

export const updateUserProfileThunk = createAsyncThunk(
  'auth/updateUserProfile',
  async ({ name, skills }, { rejectWithValue }) => {
    try {
      const data = await updateUserProfileApi({ name, skills });
      return data.user;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to update profile.');
    }
  }
);

export const updateUserPreferencesThunk = createAsyncThunk(
  'auth/updateUserPreferences',
  async (
    { experience, expectedSalary, preferredLocation, preferredWorkMode },
    { rejectWithValue }
  ) => {
    try {
      const data = await updateUserPreferencesApi({
        experience,
        expectedSalary,
        preferredLocation,
        preferredWorkMode,
      });
      return {
        preferences: data.preferences,
        user: data.user || null,
      };
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to update preferences.');
    }
  }
);

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  sessionLoading: false,
  authChecked: false,
  error: null,
  profileSaving: false,
  profileError: null,
  preferencesSaving: false,
  preferencesError: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    clearProfileStatus: (state) => {
      state.profileError = null;
      state.preferencesError = null;
    },
    clearAuthSession: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.authChecked = true;
      state.error = null;
      state.profileSaving = false;
      state.profileError = null;
      state.preferencesSaving = false;
      state.preferencesError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Session restoration
      .addCase(fetchCurrentUser.pending, (state) => {
        state.sessionLoading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.sessionLoading = false;
        state.authChecked = true;
        state.user = action.payload;
        state.isAuthenticated = Boolean(action.payload);
        state.error = null;
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.sessionLoading = false;
        if (action.payload?.aborted) {
          return;
        }
        state.authChecked = true;
        state.user = null;
        state.isAuthenticated = false;
        // Do not surface 401 unauthenticated state as a UI error
        state.error = action.payload?.unauthenticated ? null : action.payload?.message || null;
      })

      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = Boolean(action.payload);
        state.authChecked = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Sign in failed.';
      })

      // Register (does not set auth cookie; redirects to login)
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Registration failed.';
      })

      // Register Employer (does not set auth cookie; redirects to login)
      .addCase(registerEmployer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerEmployer.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(registerEmployer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Employer registration failed.';
      })

      // Logout (always clear local auth state cleanly)
      .addCase(logoutUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.authChecked = true;
        state.error = null;
        state.profileSaving = false;
        state.profileError = null;
        state.preferencesSaving = false;
        state.preferencesError = null;
      })
      .addCase(logoutUser.rejected, (state) => {
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.authChecked = true;
        state.profileSaving = false;
        state.profileError = null;
        state.preferencesSaving = false;
        state.preferencesError = null;
      })

      // Update profile (name & skills)
      .addCase(updateUserProfileThunk.pending, (state) => {
        state.profileSaving = true;
        state.profileError = null;
      })
      .addCase(updateUserProfileThunk.fulfilled, (state, action) => {
        state.profileSaving = false;
        state.profileError = null;
        if (action.payload) {
          state.user = action.payload;
        }
      })
      .addCase(updateUserProfileThunk.rejected, (state, action) => {
        state.profileSaving = false;
        state.profileError = action.payload || 'Failed to update profile.';
      })

      // Update jobseeker preferences
      .addCase(updateUserPreferencesThunk.pending, (state) => {
        state.preferencesSaving = true;
        state.preferencesError = null;
      })
      .addCase(updateUserPreferencesThunk.fulfilled, (state, action) => {
        state.preferencesSaving = false;
        state.preferencesError = null;
        if (action.payload?.user) {
          state.user = action.payload.user;
        } else if (state.user && action.payload?.preferences) {
          state.user = {
            ...state.user,
            preferences: action.payload.preferences,
          };
        }
      })
      .addCase(updateUserPreferencesThunk.rejected, (state, action) => {
        state.preferencesSaving = false;
        state.preferencesError = action.payload || 'Failed to update preferences.';
      });
  },
});

export const { clearAuthError, clearProfileStatus, clearAuthSession } =
  authSlice.actions;

export const selectAuthUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectSessionLoading = (state) => state.auth.sessionLoading;
export const selectAuthChecked = (state) => state.auth.authChecked;
export const selectAuthError = (state) => state.auth.error;
export const selectProfileSaving = (state) => state.auth.profileSaving;
export const selectProfileError = (state) => state.auth.profileError;
export const selectPreferencesSaving = (state) => state.auth.preferencesSaving;
export const selectPreferencesError = (state) => state.auth.preferencesError;

export default authSlice.reducer;
