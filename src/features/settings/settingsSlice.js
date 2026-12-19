import { createSlice } from '@reduxjs/toolkit';
import { loadFromLocalStorage, saveToLocalStorage, STORAGE_KEYS } from '../../utils/localStorage';

const defaultSettings = {
  theme: 'light', // 'light' | 'dark'
  emailNotifications: true,
  jobAlerts: true,
  recommendationsEnabled: true,
  autoRecordApplications: true, // Prompt to record after external link open
  showSalaryFirst: false,
};

const savedSettings = loadFromLocalStorage(STORAGE_KEYS.SETTINGS, defaultSettings);

// Synchronize initial theme with DOM
if (typeof document !== 'undefined') {
  if (savedSettings.theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

const initialState = savedSettings;

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      if (typeof document !== 'undefined') {
        if (state.theme === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      }
      saveToLocalStorage(STORAGE_KEYS.SETTINGS, state);
    },
    setTheme: (state, action) => {
      state.theme = action.payload;
      if (typeof document !== 'undefined') {
        if (state.theme === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      }
      saveToLocalStorage(STORAGE_KEYS.SETTINGS, state);
    },
    toggleSetting: (state, action) => {
      const key = action.payload;
      if (key in state && key !== 'theme') {
        state[key] = !state[key];
        saveToLocalStorage(STORAGE_KEYS.SETTINGS, state);
      }
    },
    updateSettings: (state, action) => {
      const updated = { ...state, ...action.payload };
      if (typeof document !== 'undefined') {
        if (updated.theme === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      }
      saveToLocalStorage(STORAGE_KEYS.SETTINGS, updated);
      return updated;
    },
    resetSettings: () => {
      if (typeof document !== 'undefined') {
        document.documentElement.classList.remove('dark');
      }
      saveToLocalStorage(STORAGE_KEYS.SETTINGS, defaultSettings);
      return defaultSettings;
    },
  },
});

export const { toggleTheme, setTheme, toggleSetting, updateSettings, resetSettings } = settingsSlice.actions;
export const selectSettings = (state) => state.settings;
export const selectTheme = (state) => state.settings.theme;

export default settingsSlice.reducer;
