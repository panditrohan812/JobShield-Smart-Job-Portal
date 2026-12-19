import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import jobsReducer from '../features/jobs/jobsSlice';
import savedJobsReducer from '../features/savedJobs/savedJobsSlice';
import applicationsReducer from '../features/applications/applicationsSlice';
import profileReducer from '../features/profile/profileSlice';
import settingsReducer from '../features/settings/settingsSlice';
import intelligenceReducer from '../features/intelligence/intelligenceSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    jobs: jobsReducer,
    savedJobs: savedJobsReducer,
    applications: applicationsReducer,
    profile: profileReducer,
    settings: settingsReducer,
    intelligence: intelligenceReducer,
  },
  devTools: process.env.NODE_ENV !== 'production',
});

export default store;
