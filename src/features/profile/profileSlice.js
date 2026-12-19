import { createSlice } from '@reduxjs/toolkit';
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  clearAuthSession,
  updateUserProfileThunk,
  updateUserPreferencesThunk,
} from '../auth/authSlice';

const emptyProfile = {
  fullName: '',
  email: '',
  role: '',
  skills: [],
  experienceLevel: '',
  expectedSalary: '',
  location: '',
  preferredWorkMode: '',
};

function syncFromUser(user) {
  if (!user) return { ...emptyProfile };
  const prefs = user.preferences || {};
  return {
    fullName: user.name || '',
    email: user.email || '',
    role: user.role || '',
    skills: Array.isArray(user.skills) ? user.skills : [],
    experienceLevel: prefs.experience || '',
    expectedSalary: prefs.expectedSalary || '',
    location: prefs.preferredLocation || '',
    preferredWorkMode: prefs.preferredWorkMode || '',
  };
}

const initialState = { ...emptyProfile };

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    clearProfile: () => ({ ...emptyProfile }),
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentUser.fulfilled, (_state, action) =>
        syncFromUser(action.payload)
      )
      .addCase(fetchCurrentUser.rejected, (_state, action) => {
        if (!action.payload?.aborted) {
          return { ...emptyProfile };
        }
      })
      .addCase(loginUser.fulfilled, (_state, action) =>
        syncFromUser(action.payload)
      )
      .addCase(updateUserProfileThunk.fulfilled, (_state, action) =>
        syncFromUser(action.payload)
      )
      .addCase(updateUserPreferencesThunk.fulfilled, (state, action) => {
        if (action.payload?.user) {
          return syncFromUser(action.payload.user);
        }
        const prefs = action.payload?.preferences || {};
        return {
          ...state,
          experienceLevel: prefs.experience ?? state.experienceLevel,
          expectedSalary: prefs.expectedSalary ?? state.expectedSalary,
          location: prefs.preferredLocation ?? state.location,
          preferredWorkMode: prefs.preferredWorkMode ?? state.preferredWorkMode,
        };
      })
      .addCase(logoutUser.fulfilled, () => ({ ...emptyProfile }))
      .addCase(logoutUser.rejected, () => ({ ...emptyProfile }))
      .addCase(clearAuthSession, () => ({ ...emptyProfile }));
  },
});

export const { clearProfile } = profileSlice.actions;
export const selectProfile = (state) => state.profile;

export default profileSlice.reducer;
