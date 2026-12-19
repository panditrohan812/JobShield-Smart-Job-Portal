import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  User,
  Mail,
  Briefcase,
  MapPin,
  Save,
  CheckCircle,
  Plus,
  X,
  DollarSign,
  SlidersHorizontal,
  AlertCircle,
  Wifi,
  ShieldCheck,
} from 'lucide-react';
import {
  selectAuthUser,
  updateUserProfileThunk,
  updateUserPreferencesThunk,
  clearProfileStatus,
  selectProfileSaving,
  selectProfileError,
  selectPreferencesSaving,
  selectPreferencesError,
} from '../features/auth/authSlice';
import Button from '../components/common/Button';
import { getCompanyInitials } from '../utils/normalizeJob';

const WORK_MODE_LABELS = {
  '': 'Any / Not specified',
  remote: 'Remote',
  onsite: 'On-site',
  hybrid: 'Hybrid',
};

export default function Profile() {
  const dispatch = useDispatch();
  const authUser = useSelector(selectAuthUser);
  const profileSaving = useSelector(selectProfileSaving);
  const profileError = useSelector(selectProfileError);
  const preferencesSaving = useSelector(selectPreferencesSaving);
  const preferencesError = useSelector(selectPreferencesError);

  const [name, setName] = useState('');
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState('');
  const [localProfileError, setLocalProfileError] = useState('');
  const [profileSavedNotice, setProfileSavedNotice] = useState(false);

  const [prefsForm, setPrefsForm] = useState({
    experience: '',
    expectedSalary: '',
    preferredLocation: '',
    preferredWorkMode: '',
  });
  const [prefsSavedNotice, setPrefsSavedNotice] = useState(false);

  const profileTimerRef = useRef(null);
  const prefsTimerRef = useRef(null);

  useEffect(() => {
    dispatch(clearProfileStatus());
    return () => {
      if (profileTimerRef.current) clearTimeout(profileTimerRef.current);
      if (prefsTimerRef.current) clearTimeout(prefsTimerRef.current);
    };
  }, [dispatch]);

  // Sync local form state whenever authenticated user updates in Redux
  useEffect(() => {
    if (authUser) {
      setName(authUser.name || '');
      setSkills(Array.isArray(authUser.skills) ? authUser.skills : []);
      const prefs = authUser.preferences || {};
      setPrefsForm({
        experience: prefs.experience || '',
        expectedSalary: prefs.expectedSalary || '',
        preferredLocation: prefs.preferredLocation || '',
        preferredWorkMode: prefs.preferredWorkMode || '',
      });
    }
  }, [authUser]);

  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    const exists = skills.some((s) => s.toLowerCase() === trimmed.toLowerCase());
    if (!exists) {
      setSkills((prev) => [...prev, trimmed]);
    }
    setNewSkill('');
  };

  const handleSkillKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill();
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills((prev) => prev.filter((s) => s !== skillToRemove));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLocalProfileError('');
    setProfileSavedNotice(false);
    dispatch(clearProfileStatus());

    const trimmedName = name.trim();
    if (!trimmedName) {
      setLocalProfileError('Full name is required.');
      return;
    }

    try {
      await dispatch(
        updateUserProfileThunk({
          name: trimmedName,
          skills,
        })
      ).unwrap();

      setProfileSavedNotice(true);
      if (profileTimerRef.current) clearTimeout(profileTimerRef.current);
      profileTimerRef.current = setTimeout(() => {
        setProfileSavedNotice(false);
      }, 3500);
    } catch (errMessage) {
      setLocalProfileError(
        typeof errMessage === 'string' ? errMessage : 'Failed to save profile.'
      );
    }
  };

  const handlePrefChange = (e) => {
    const { name: fieldName, value } = e.target;
    setPrefsForm((prev) => ({ ...prev, [fieldName]: value }));
    setPrefsSavedNotice(false);
    if (preferencesError) dispatch(clearProfileStatus());
  };

  const handlePreferencesSubmit = async (e) => {
    e.preventDefault();
    setPrefsSavedNotice(false);
    dispatch(clearProfileStatus());

    try {
      await dispatch(
        updateUserPreferencesThunk({
          experience: prefsForm.experience.trim(),
          expectedSalary: prefsForm.expectedSalary.trim(),
          preferredLocation: prefsForm.preferredLocation.trim(),
          preferredWorkMode: prefsForm.preferredWorkMode,
        })
      ).unwrap();

      setPrefsSavedNotice(true);
      if (prefsTimerRef.current) clearTimeout(prefsTimerRef.current);
      prefsTimerRef.current = setTimeout(() => {
        setPrefsSavedNotice(false);
      }, 3500);
    } catch {
      // Handled via preferencesError selector
    }
  };

  const initials = getCompanyInitials(name || authUser?.name || 'User');
  const isJobseeker = authUser?.role === 'jobseeker';
  const displayedProfileError = localProfileError || profileError;

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in relative">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <User className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            My Profile &amp; Preferences
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your JobShield account details, skills, and job matching preferences.
          </p>
        </div>

        {(profileSavedNotice || prefsSavedNotice) && (
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800">
            <CheckCircle className="w-4 h-4" /> Saved to MongoDB!
          </span>
        )}
      </div>

      {/* Profile Summary Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-soft flex flex-col sm:flex-row items-center gap-6">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white font-black text-2xl flex items-center justify-center shadow-lg shrink-0">
          {initials}
        </div>
        <div className="text-center sm:text-left flex-1 min-w-0">
          <div className="flex items-center gap-2 justify-center sm:justify-start flex-wrap">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white truncate">
              {name || authUser?.name || 'Authenticated User'}
            </h2>
            {authUser?.role && (
              <span className="text-[10px] font-semibold uppercase bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                {authUser.role}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 mt-2.5 text-xs text-slate-600 dark:text-slate-400">
            {authUser?.email && (
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                {authUser.email}
              </span>
            )}
            {isJobseeker && prefsForm.preferredLocation && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {prefsForm.preferredLocation}
              </span>
            )}
            {isJobseeker && prefsForm.preferredWorkMode && (
              <span className="flex items-center gap-1">
                <Wifi className="w-3.5 h-3.5 text-slate-400" />
                {WORK_MODE_LABELS[prefsForm.preferredWorkMode] || prefsForm.preferredWorkMode}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Form 1: Account Profile & Skills */}
      <form onSubmit={handleProfileSubmit} className="space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-soft space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-indigo-500" />
              Account Details &amp; Skills
            </h3>
            <span className="text-[11px] text-slate-400">Synced with MongoDB</span>
          </div>

          {displayedProfileError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 p-3 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{displayedProfileError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                <input
                  id="profile-name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setLocalProfileError('');
                    setProfileSavedNotice(false);
                  }}
                  placeholder="Enter your full name"
                  className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white pl-9 pr-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Account Email (Read-only)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                <input
                  id="profile-email"
                  type="email"
                  readOnly
                  value={authUser?.email || ''}
                  className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 pl-9 pr-3 py-2.5 focus:outline-none cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* Skills Section */}
          <div className="pt-2 space-y-3">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Skills ({skills.length})
            </label>

            {skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 text-xs font-medium bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 px-3 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="hover:text-rose-600 dark:hover:text-rose-400 p-0.5 rounded-full"
                      aria-label={`Remove skill ${skill}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                No skills added yet. Add your technical skills below for smart job matching and skill-gap analysis.
              </p>
            )}

            <div className="flex gap-2 max-w-sm pt-1">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={handleSkillKeyDown}
                placeholder="Add skill (e.g. React, Node.js)..."
                className="flex-1 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <Button
                type="button"
                variant="secondary"
                size="xs"
                icon={Plus}
                onClick={handleAddSkill}
              >
                Add
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            {profileSavedNotice && (
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <CheckCircle className="w-4 h-4" /> Profile Updated!
              </span>
            )}
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={profileSaving}
              icon={profileSavedNotice ? CheckCircle : Save}
            >
              {profileSaving ? 'Saving Profile...' : 'Save Profile'}
            </Button>
          </div>
        </div>
      </form>

      {/* Form 2: Jobseeker Preferences */}
      {isJobseeker && (
        <form onSubmit={handlePreferencesSubmit} className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-soft space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-indigo-500" />
                Jobseeker Preferences
              </h3>
              <span className="text-[11px] text-slate-400">Used for consistency checks</span>
            </div>

            {preferencesError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 p-3 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{preferencesError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="pref-experience"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Experience Level
                </label>
                <div className="relative">
                  <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    id="pref-experience"
                    name="experience"
                    type="text"
                    value={prefsForm.experience}
                    onChange={handlePrefChange}
                    placeholder="e.g. 1-2 Years"
                    className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white pl-9 pr-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="pref-salary"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Expected Salary
                </label>
                <div className="relative">
                  <DollarSign className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    id="pref-salary"
                    name="expectedSalary"
                    type="text"
                    value={prefsForm.expectedSalary}
                    onChange={handlePrefChange}
                    placeholder="e.g. 5-8 LPA"
                    className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white pl-9 pr-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="pref-location"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Preferred Location
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    id="pref-location"
                    name="preferredLocation"
                    type="text"
                    value={prefsForm.preferredLocation}
                    onChange={handlePrefChange}
                    placeholder="e.g. Ahmedabad, India"
                    className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white pl-9 pr-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="pref-work-mode"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Preferred Work Mode
                </label>
                <select
                  id="pref-work-mode"
                  name="preferredWorkMode"
                  value={prefsForm.preferredWorkMode}
                  onChange={handlePrefChange}
                  className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="">Any / Not specified</option>
                  <option value="remote">Remote</option>
                  <option value="onsite">On-site</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              {prefsSavedNotice && (
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <CheckCircle className="w-4 h-4" /> Preferences Saved!
                </span>
              )}
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={preferencesSaving}
                icon={prefsSavedNotice ? CheckCircle : Save}
              >
                {preferencesSaving ? 'Saving Preferences...' : 'Save Preferences'}
              </Button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
