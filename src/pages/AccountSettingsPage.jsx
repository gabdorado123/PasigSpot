import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ArrowLeft,
  Camera,
  User,
  Compass,
  Lock,
  SlidersHorizontal,
  LayoutDashboard,
  Database,
  ShieldCheck,
} from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';
import { useToast } from '../context/useToast';

const TRANSIT_OPTIONS = [
  'Pasig River Ferry',
  'Jeepney / Tricycle',
  'UV Express / Bus',
  'Walking / Private Vehicle',
];

const ADMIN_SECTION_OPTIONS = [
  'Directory Overview',
  'Tourist Spots Management',
  'Reviews Moderation',
  'Outdated Info & Reports',
];

const COMMUTER_CATEGORIES = [
  {
    id: 'profile',
    label: 'Profile Information',
    description: 'Photo, display name & email',
    icon: User,
  },
  {
    id: 'commute',
    label: 'Commute Defaults',
    description: 'Transit mode & starting hub',
    icon: Compass,
  },
  {
    id: 'security',
    label: 'Password & Security',
    description: 'Update your account password',
    icon: Lock,
  },
  {
    id: 'data',
    label: 'Data & Account',
    description: 'Shortlist reset & account removal',
    icon: SlidersHorizontal,
  },
];

const ADMIN_CATEGORIES = [
  {
    id: 'profile',
    label: 'Profile Information',
    description: 'Photo, admin name & official email',
    icon: User,
  },
  {
    id: 'workspace',
    label: 'Admin Workspace',
    description: 'Dashboard default & office info',
    icon: LayoutDashboard,
  },
  {
    id: 'security',
    label: 'Password & Security',
    description: 'Update administrator password',
    icon: Lock,
  },
  {
    id: 'data',
    label: 'Directory & Data',
    description: 'Local demo reset & access policy',
    icon: Database,
  },
];

export default function AccountSettingsPage({
  user,
  onUpdateUser,
  savedCount = 0,
  onClearAllSaved,
  onDeleteAccount,
}) {
  const { showToast } = useToast();
  const isAdmin = user?.role === 'Admin';
  const categories = isAdmin ? ADMIN_CATEGORIES : COMMUTER_CATEGORIES;

  const [activeTab, setActiveTab] = useState('profile');

  // Profile Details state
  const [fullName, setFullName] = useState(
    user?.full_name || user?.name || ''
  );
  const [email, setEmail] = useState(user?.email || '');
  const [profileError, setProfileError] = useState('');

  // Commuter Defaults state
  const [preferredTransit, setPreferredTransit] = useState(
    user?.preferredTransit || 'Pasig River Ferry'
  );
  const [defaultOrigin, setDefaultOrigin] = useState(
    user?.defaultOrigin || ''
  );

  // Admin Workspace Defaults state
  const [defaultAdminSection, setDefaultAdminSection] = useState(
    user?.defaultAdminSection || 'Directory Overview'
  );
  const [officeDivision, setOfficeDivision] = useState(
    user?.officeDivision || 'Pasig City Cultural Affairs & Tourism Office'
  );

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Confirmation Modals
  const [showClearSavedModal, setShowClearSavedModal] = useState(false);
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
  const [showResetDirectoryModal, setShowResetDirectoryModal] = useState(false);

  useEffect(() => {
    setFullName(user?.full_name || user?.name || '');
    setEmail(user?.email || '');
    setPreferredTransit(user?.preferredTransit || 'Pasig River Ferry');
    setDefaultOrigin(user?.defaultOrigin || '');
    setDefaultAdminSection(user?.defaultAdminSection || 'Directory Overview');
    setOfficeDivision(
      user?.officeDivision || 'Pasig City Cultural Affairs & Tourism Office'
    );
  }, [user]);

  useEffect(() => {
    setActiveTab('profile');
  }, [isAdmin]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setProfileError('');
    setPasswordError('');
  };

  const previewInitials = (() => {
    const parts = (fullName || 'GD').trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return (parts[0] || 'GD').slice(0, 2).toUpperCase();
  })();

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setProfileError('');

    const cleanName = fullName.trim();
    const cleanEmail = email.trim();

    if (!cleanName) {
      setProfileError('Please enter your display name.');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setProfileError('Please enter a valid email address.');
      return;
    }

    onUpdateUser?.({
      ...user,
      full_name: cleanName,
      name: cleanName,
      email: cleanEmail,
    });

    showToast({
      type: 'profile',
      title: isAdmin ? 'Admin Profile Updated' : 'Profile Updated',
      message: 'Your changes have been saved.',
    });
  };

  const handleRemoveAvatar = () => {
    onUpdateUser?.({
      ...user,
      avatar: '',
    });

    showToast({
      type: 'info',
      title: 'Profile photo removed',
      message: 'Your avatar has been reset to your initials.',
    });
  };

  const handleSaveCommute = (e) => {
    e.preventDefault();

    onUpdateUser?.({
      ...user,
      preferredTransit,
      defaultOrigin: defaultOrigin.trim(),
    });

    showToast({
      type: 'success',
      title: 'Commute Defaults Saved',
      message: 'Your preferred transit mode and starting point were updated.',
    });
  };

  const handleSaveAdminWorkspace = (e) => {
    e.preventDefault();

    onUpdateUser?.({
      ...user,
      defaultAdminSection,
      officeDivision:
        officeDivision.trim() || 'Pasig City Cultural Affairs & Tourism Office',
    });

    showToast({
      type: 'success',
      title: 'Workspace Preferences Saved',
      message: 'Your administrator dashboard preferences were updated.',
    });
  };

  const handleUpdatePassword = (e) => {
    e.preventDefault();
    setPasswordError('');

    if (!currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');

    showToast({
      type: 'success',
      title: 'Password Updated',
      message: isAdmin
        ? 'Your administrator password has been changed.'
        : 'Your account password has been changed.',
    });
  };

  const handleResetDirectoryDemoData = () => {
    try {
      localStorage.removeItem('pasigspot_spots_v1');
      localStorage.removeItem('pasigspot_reviews_v1');
      localStorage.removeItem('pasigspot_hidden_seed_reviews_v1');
      localStorage.removeItem('pasigspot_reports_v1');
      window.dispatchEvent(new CustomEvent('pasigspot:spots-updated'));
      window.dispatchEvent(new CustomEvent('pasigspot:reviews-updated'));
      window.dispatchEvent(new CustomEvent('pasigspot:reports-updated'));
    } catch {
      // Ignore storage errors
    }

    setShowResetDirectoryModal(false);
    showToast({
      type: 'success',
      title: 'Directory Data Restored',
      message:
        'Tourist spots, reviews, and report queues have been reset to default records.',
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10">
        {/* Top Back Link & Page Title */}
        <div className="mb-7">
          <Link
            to="/profile"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1D5B96] hover:text-[#0A2E52] mb-3"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>
              {isAdmin ? 'Back to Admin Profile' : 'Back to My Profile'}
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0A2E52] tracking-tight">
              {isAdmin ? 'Admin Settings' : 'Account Settings'}
            </h1>
            {isAdmin && (
              <span className="px-2.5 py-0.5 rounded-md bg-[#EEF4F9] text-[#0A2E52] text-[11px] font-bold uppercase tracking-wider">
                Admin
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {isAdmin
              ? 'Manage your administrator details, workspace defaults, and security.'
              : 'Manage your profile details, commute defaults, and security.'}
          </p>
        </div>

        {/* Two-Column Settings Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Left Category Sidebar (Horizontal Pills on Mobile, Vertical Menu on Desktop) */}
          <nav
            aria-label="Account settings categories"
            className="md:col-span-4 bg-white rounded-xl border border-slate-200/90 p-2 shadow-2xs flex md:flex-col gap-1 overflow-x-auto"
          >
            {categories.map((category) => {
              const Icon = category.icon;
              const isActive = activeTab === category.id;

              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleSelectTab(category.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-left transition-colors shrink-0 md:shrink cursor-pointer ${
                    isActive
                      ? 'bg-[#EEF4F9] text-[#0A2E52]'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-[#0A2E52]'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-white text-[#0A2E52] shadow-2xs'
                        : 'bg-slate-100/80 text-slate-500'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="min-w-0">
                    <p
                      className={`text-xs sm:text-sm truncate ${
                        isActive ? 'font-bold text-[#0A2E52]' : 'font-semibold'
                      }`}
                    >
                      {category.label}
                    </p>
                    <p className="hidden md:block text-[11px] text-slate-400 truncate mt-0.5">
                      {category.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Right Active Category Panel */}
          <div className="md:col-span-8">
            {/* 1. PROFILE INFORMATION */}
            {activeTab === 'profile' && (
              <form
                onSubmit={handleSaveProfile}
                className="bg-white rounded-xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6"
              >
                <div className="pb-5 border-b border-slate-100 flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-[#0A2E52]">
                      Profile Information
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {isAdmin
                        ? 'Update your administrator photo, display name, and official contact email.'
                        : 'Update your profile photo, display name, and contact email.'}
                    </p>
                  </div>

                  {isAdmin && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EEF4F9] text-[#0A2E52] text-[11px] font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#1D5B96]" />
                      <span>Administrator</span>
                    </span>
                  )}
                </div>

                {/* Profile Photo Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                  <div className="flex items-center gap-4">
                    <Link
                      to="/profile/avatar"
                      state={{ from: '/settings' }}
                      title="Upload & crop profile photo"
                      className="w-14 h-14 rounded-full overflow-hidden bg-[#0A2E52] text-white text-base font-bold flex items-center justify-center shrink-0 ring-2 ring-slate-100"
                    >
                      {user?.avatar ? (
                        <img
                          src={user.avatar}
                          alt={fullName || 'Profile'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>{previewInitials}</span>
                      )}
                    </Link>

                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        Profile Photo
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {isAdmin
                          ? 'Shown on your top navigation bar and admin profile.'
                          : 'Shown on your top bar and posted reviews.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to="/profile/avatar"
                      state={{ from: '/settings' }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-slate-100 text-xs font-semibold text-[#0A2E52] transition-colors"
                    >
                      <Camera className="w-3.5 h-3.5 text-[#1D5B96]" />
                      <span>
                        {user?.avatar ? 'Change Photo' : 'Upload Photo'}
                      </span>
                    </Link>

                    {user?.avatar && (
                      <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        className="px-3 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>

                {/* Editable Name & Email Fields */}
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="settings-name"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {isAdmin ? 'Administrator Display Name' : 'Display Name'}
                    </label>
                    <input
                      id="settings-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={
                        isAdmin ? 'e.g., Pasig Tourism Admin' : 'e.g., Juan Dela Cruz'
                      }
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0A2E52]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="settings-email"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {isAdmin ? 'Official Email Address' : 'Email Address'}
                    </label>
                    <input
                      id="settings-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={
                        isAdmin
                          ? 'admin@pasigcity.gov.ph'
                          : 'you@example.com'
                      }
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0A2E52]"
                    />
                  </div>
                </div>

                {profileError && (
                  <p className="text-xs font-medium text-red-600">
                    {profileError}
                  </p>
                )}

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            )}

            {/* 2A. ADMIN WORKSPACE (Admin Only) */}
            {isAdmin && activeTab === 'workspace' && (
              <form
                onSubmit={handleSaveAdminWorkspace}
                className="bg-white rounded-xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6"
              >
                <div className="pb-5 border-b border-slate-100">
                  <h2 className="text-base sm:text-lg font-bold text-[#0A2E52]">
                    Admin Workspace
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Configure your default Admin Dashboard focus and official
                    tourism office label.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="settings-admin-section"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Primary Dashboard Focus
                    </label>
                    <select
                      id="settings-admin-section"
                      value={defaultAdminSection}
                      onChange={(e) => setDefaultAdminSection(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0A2E52]"
                    >
                      {ADMIN_SECTION_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="settings-office-division"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Office / Division
                    </label>
                    <input
                      id="settings-office-division"
                      type="text"
                      value={officeDivision}
                      onChange={(e) => setOfficeDivision(e.target.value)}
                      placeholder="e.g., Pasig City Cultural Affairs & Tourism Office"
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0A2E52]"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Save Workspace Settings
                  </button>
                </div>
              </form>
            )}

            {/* 2B. COMMUTE DEFAULTS (Commuter Only) */}
            {!isAdmin && activeTab === 'commute' && (
              <form
                onSubmit={handleSaveCommute}
                className="bg-white rounded-xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6"
              >
                <div className="pb-5 border-b border-slate-100">
                  <h2 className="text-base sm:text-lg font-bold text-[#0A2E52]">
                    Commute Defaults
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Pre-fill your preferred transit mode and starting point in
                    the destination route estimator.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="settings-transit"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Preferred Transit Mode
                    </label>
                    <select
                      id="settings-transit"
                      value={preferredTransit}
                      onChange={(e) => setPreferredTransit(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0A2E52]"
                    >
                      {TRANSIT_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="settings-origin"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Usual Starting Point
                    </label>
                    <input
                      id="settings-origin"
                      type="text"
                      value={defaultOrigin}
                      onChange={(e) => setDefaultOrigin(e.target.value)}
                      placeholder="e.g., MRT Shaw Crossing or Ortigas"
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0A2E52]"
                    />
                    <p className="text-[11px] text-slate-400 mt-1.5">
                      Automatically populates the starting hub whenever you open
                      a spot&rsquo;s commute planner.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Update Preferences
                  </button>
                </div>
              </form>
            )}

            {/* 3. PASSWORD & SECURITY */}
            {activeTab === 'security' && (
              <form
                onSubmit={handleUpdatePassword}
                className="bg-white rounded-xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6"
              >
                <div className="pb-5 border-b border-slate-100">
                  <h2 className="text-base sm:text-lg font-bold text-[#0A2E52]">
                    Password &amp; Security
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isAdmin
                      ? 'Change your administrator password to keep PasigSpot directory controls protected.'
                      : 'Change your password to keep your saved spots and reviews protected.'}
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="settings-current-pw"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Current Password
                    </label>
                    <input
                      id="settings-current-pw"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0A2E52]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="settings-new-pw"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        New Password
                      </label>
                      <input
                        id="settings-new-pw"
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0A2E52]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="settings-confirm-pw"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Confirm New Password
                      </label>
                      <input
                        id="settings-confirm-pw"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0A2E52]"
                      />
                    </div>
                  </div>
                </div>

                {passwordError && (
                  <p className="text-xs font-medium text-red-600">
                    {passwordError}
                  </p>
                )}

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Update Password
                  </button>
                </div>
              </form>
            )}

            {/* 4A. DIRECTORY & DATA (Admin Only) */}
            {isAdmin && activeTab === 'data' && (
              <section className="bg-white rounded-xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6">
                <div className="pb-5 border-b border-slate-100">
                  <h2 className="text-base sm:text-lg font-bold text-[#0A2E52]">
                    Directory &amp; Data
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Restore default Pasig City directory records or review
                    administrator account protections.
                  </p>
                </div>

                <div className="divide-y divide-slate-100">
                  <div className="py-4 first:pt-0 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        Reset directory demo data
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Restore default tourist spots, operating statuses,
                        reviews, and report queues in this browser.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowResetDirectoryModal(true)}
                      className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:border-slate-300 text-xs font-semibold text-slate-700 hover:text-[#0A2E52] transition-colors cursor-pointer"
                    >
                      Restore Defaults
                    </button>
                  </div>

                  <div className="py-4 last:pb-0 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        Administrator account protection
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        System administrator accounts cannot be self-deleted to
                        preserve continuous access to the Admin Dashboard.
                      </p>
                    </div>
                    <span className="px-3 py-1.5 rounded-xl bg-[#EEF4F9] text-[#0A2E52] text-xs font-semibold shrink-0">
                      Protected Role
                    </span>
                  </div>
                </div>
              </section>
            )}

            {/* 4B. DATA & ACCOUNT (Commuter Only) */}
            {!isAdmin && activeTab === 'data' && (
              <section className="bg-white rounded-xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6">
                <div className="pb-5 border-b border-slate-100">
                  <h2 className="text-base sm:text-lg font-bold text-[#0A2E52]">
                    Data &amp; Account
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Manage your saved destinations or remove your account from
                    this browser.
                  </p>
                </div>

                <div className="divide-y divide-slate-100">
                  <div className="py-4 first:pt-0 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        Clear saved spots
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Remove all {savedCount} bookmarked destination
                        {savedCount === 1 ? '' : 's'} from your shortlist.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={savedCount === 0}
                      onClick={() => setShowClearSavedModal(true)}
                      className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:border-slate-300 text-xs font-semibold text-slate-700 hover:text-[#0A2E52] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      Clear Shortlist
                    </button>
                  </div>

                  <div className="py-4 last:pb-0 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-red-600">
                        Delete account
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Sign out and remove your local profile and shortlist
                        data.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowDeleteAccountModal(true)}
                      className="px-4 py-2 rounded-xl border border-red-200 bg-red-50/60 hover:bg-red-50 text-xs font-semibold text-red-600 transition-colors cursor-pointer"
                    >
                      Delete Account
                    </button>
                  </div>
                </div>
              </section>
            )}
          </div>
        </div>
      </main>

      {/* Restore Directory Demo Data Modal (Admin) */}
      <ConfirmModal
        isOpen={showResetDirectoryModal}
        title="Restore default directory data?"
        description="Any local edits to tourist spots, closure statuses, reviews, and reports in this browser will be reset to their initial Pasig City records."
        confirmLabel="Restore defaults"
        cancelLabel="Cancel"
        onConfirm={handleResetDirectoryDemoData}
        onCancel={() => setShowResetDirectoryModal(false)}
      />

      {/* Clear Shortlist Modal (Commuter) */}
      <ConfirmModal
        isOpen={showClearSavedModal}
        title="Clear your entire shortlist?"
        description={`All ${savedCount} saved destinations will be removed from your shortlist. You can save them again anytime.`}
        confirmLabel="Clear all"
        cancelLabel="Cancel"
        onConfirm={() => {
          onClearAllSaved?.();
          setShowClearSavedModal(false);
        }}
        onCancel={() => setShowClearSavedModal(false)}
      />

      {/* Delete Account Modal (Commuter) */}
      <ConfirmModal
        isOpen={showDeleteAccountModal}
        title="Delete your PasigSpot account?"
        description="Your local account profile and saved shortlist will be removed from this browser."
        confirmLabel="Delete account"
        cancelLabel="Cancel"
        onConfirm={() => {
          setShowDeleteAccountModal(false);
          onDeleteAccount?.();
        }}
        onCancel={() => setShowDeleteAccountModal(false)}
      />
    </div>
  );
}