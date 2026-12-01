import { useState, useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { Bookmark, X } from 'lucide-react';
import Navbar from './components/NavBar';
import LandingPage from './pages/LandingPage';
import ExplorePage from './pages/ExplorePage';
import SavedSpotsPage from './pages/SavedSpotsPage';
import SpotDetailsPage from './pages/SpotDetailsPage';
import FerryGuidePage from './pages/FerryGuidePage';
import ProfilePage from './pages/ProfilePage';
import AvatarCropPage from './pages/AvatarCropPage';
import AccountSettingsPage from './pages/AccountSettingsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import NotFoundPage from './pages/NotFoundPage';
import UnauthorizedPage from './pages/UnauthorizedPage';
import ConfirmModal from './components/ConfirmModal';
import {
  RouteProgressBar,
  NetworkStatusBanner,
} from './components/LoadingPrimitives';
import { ToastProvider } from './context/ToastContext';
import { useToast } from './context/useToast';
import { getSpots } from './data/pasigSpotsStore';
import LoginPage from './pages/LogInPage';

function getInitials(name) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return (parts[0] || 'GD').slice(0, 2).toUpperCase();
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function RequireAuth({ user, children }) {
  const location = useLocation();
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}

function RequireAdmin({ user, children }) {
  const location = useLocation();
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (user.role !== 'Admin') {
    return <UnauthorizedPage user={user} />;
  }
  return children;
}

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const [user, setUser] = useState(() => {
    try {
      const storedUser = localStorage.getItem('pasigspot_user');
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  });

  const [savedIds, setSavedIds] = useState(() => {
    try {
      const stored = localStorage.getItem('pasigspot_saved_ids');
      return stored ? JSON.parse(stored) : [1, 2, 3];
    } catch {
      return [1, 2, 3];
    }
  });

  const [showSignInModal, setShowSignInModal] = useState(false);
  const [spotToRemove, setSpotToRemove] = useState(null);
  const [showSignOutModal, setShowSignOutModal] = useState(false);

  const isAuthPage =
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/forgot-password';

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('pasigspot_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('pasigspot_user');
      }
    } catch {
      // Ignore storage errors
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem('pasigspot_saved_ids', JSON.stringify(savedIds));
    } catch {
      // Ignore storage errors
    }
  }, [savedIds]);

  const handleToggleSave = (spotId) => {
    if (!user) {
      setShowSignInModal(true);
      return;
    }

    const targetSpot = getSpots().find((s) => s.spot_id === spotId);

    // Prompt before removing an already-saved spot
    if (savedIds.includes(spotId)) {
      if (targetSpot) {
        setSpotToRemove(targetSpot);
        return;
      }
    }

    // Save immediately if not yet bookmarked
    setSavedIds((prev) => [...prev, spotId]);
    showToast({
      type: 'bookmark',
      title: 'Saved to My Saved Spots',
      message: targetSpot
        ? `${targetSpot.name} was added to your shortlist.`
        : 'Destination added to your shortlist.',
    });
  };

  const confirmRemoveSpot = () => {
    if (!spotToRemove) return;
    const removedName = spotToRemove.name;
    setSavedIds((prev) => prev.filter((id) => id !== spotToRemove.spot_id));
    setSpotToRemove(null);
    showToast({
      type: 'info',
      title: 'Removed from shortlist',
      message: `${removedName} was removed from My Saved Spots.`,
    });
  };

  const handleClearAllSaved = () => {
    setSavedIds([]);
    showToast({
      type: 'info',
      title: 'Shortlist cleared',
      message: 'All saved spots have been removed.',
    });
  };

  const handleUpdateUser = (updatedUser) => {
    const displayName = updatedUser.full_name || updatedUser.name || '';
    setUser({
      ...updatedUser,
      initials: getInitials(displayName),
    });
  };

  const handleAuthenticate = (newUser) => {
    setUser(newUser);
    const firstName = (newUser?.full_name || newUser?.name || 'Traveler')
      .trim()
      .split(/\s+/)[0];
    showToast({
      type: 'success',
      title: `Welcome, ${firstName}!`,
      message:
        newUser?.role === 'Admin'
          ? 'Signed in to PasigSpot Admin Control Center.'
          : 'You are now signed in to PasigSpot.',
    });
  };

  const handleDeleteAccount = () => {
    localStorage.removeItem('pasigspot_user');
    localStorage.removeItem('pasigspot_saved_ids');
    sessionStorage.removeItem('pasigspot_admin_public_view');
    setSavedIds([]);
    setUser(null);
    navigate('/', { replace: true });
    showToast({
      type: 'warning',
      title: 'Account deleted',
      message: 'Your local profile and saved spots were removed.',
    });
  };

  const confirmSignOut = () => {
    setShowSignOutModal(false);
    localStorage.removeItem('pasigspot_user');
    sessionStorage.removeItem('pasigspot_admin_public_view');
    setUser(null);
    navigate('/', { replace: true });
    showToast({
      type: 'info',
      title: 'Signed out',
      message: 'You have been signed out of PasigSpot.',
    });
  };

  const postAuthRedirect = user?.role === 'Admin' ? '/admin' : '/explore';

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB]">
      <RouteProgressBar />
      <ScrollToTop />
      <NetworkStatusBanner />

      {!isAuthPage && (
        <Navbar
          savedCount={user ? savedIds.length : 0}
          user={user}
          onLogout={() => setShowSignOutModal(true)}
        />
      )}

      <div className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              user ? (
                <Navigate to={postAuthRedirect} replace />
              ) : (
                <LandingPage
                  savedIds={[]}
                  onToggleSave={handleToggleSave}
                  explorePath="/explore"
                />
              )
            }
          />

          <Route
            path="/explore"
            element={
              <ExplorePage
                savedIds={user ? savedIds : []}
                onToggleSave={handleToggleSave}
              />
            }
          />

          <Route path="/ferry" element={<FerryGuidePage />} />

          <Route
            path="/saved"
            element={
              <RequireAuth user={user}>
                <SavedSpotsPage
                  savedIds={savedIds}
                  onToggleSave={handleToggleSave}
                  onClearAll={handleClearAllSaved}
                />
              </RequireAuth>
            }
          />

          <Route
            path="/spots/:id"
            element={
              <SpotDetailsPage
                savedIds={user ? savedIds : []}
                onToggleSave={handleToggleSave}
                user={user}
              />
            }
          />

          <Route
            path="/profile"
            element={
              <RequireAuth user={user}>
                <ProfilePage
                  user={user}
                  savedIds={savedIds}
                  onUpdateUser={handleUpdateUser}
                />
              </RequireAuth>
            }
          />

          <Route
            path="/profile/avatar"
            element={
              <RequireAuth user={user}>
                <AvatarCropPage user={user} onUpdateUser={handleUpdateUser} />
              </RequireAuth>
            }
          />

          <Route
            path="/settings"
            element={
              <RequireAuth user={user}>
                <AccountSettingsPage
                  user={user}
                  onUpdateUser={handleUpdateUser}
                  savedCount={savedIds.length}
                  onClearAllSaved={handleClearAllSaved}
                  onDeleteAccount={handleDeleteAccount}
                />
              </RequireAuth>
            }
          />

          <Route
            path="/login"
            element={
              user ? (
                <Navigate to={postAuthRedirect} replace />
              ) : (
                <LoginPage onAuthenticate={handleAuthenticate} />
              )
            }
          />

          <Route
            path="/register"
            element={
              user ? (
                <Navigate to={postAuthRedirect} replace />
              ) : (
                <LoginPage onAuthenticate={handleAuthenticate} />
              )
            }
          />

          <Route
            path="/forgot-password"
            element={
              user ? (
                <Navigate to={postAuthRedirect} replace />
              ) : (
                <LoginPage onAuthenticate={handleAuthenticate} />
              )
            }
          />

          <Route
            path="/unauthorized"
            element={<UnauthorizedPage user={user} />}
          />

          <Route
            path="/admin/*"
            element={
              <RequireAdmin user={user}>
                <AdminDashboardPage user={user} />
              </RequireAdmin>
            }
          />

          <Route
            path="*"
            element={<NotFoundPage isAuthenticated={Boolean(user)} />}
          />
        </Routes>
      </div>

      {/* Guest Sign-In Prompt */}
      {showSignInModal && (
        <div
          onClick={() => setShowSignInModal(false)}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-7 shadow-2xl text-center relative"
          >
            <button
              type="button"
              onClick={() => setShowSignInModal(false)}
              aria-label="Close modal"
              className="absolute top-4 right-4 w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-xl bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center mx-auto mb-4">
              <Bookmark className="w-6 h-6" />
            </div>

            <h2 className="text-xl font-bold text-[#0A2E52] mb-2">
              Sign in to save spots
            </h2>
            <p className="text-sm text-slate-500 mb-6">
              Create a free PasigSpot shortlist to bookmark destinations and
              calculate entrance fees before your trip.
            </p>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowSignInModal(false);
                  navigate('/login');
                }}
                className="py-2.5 px-4 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setShowSignInModal(false)}
                className="py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 text-sm font-medium transition-colors cursor-pointer"
              >
                Maybe Later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Remove Saved Spot Prompt (Explore, Saved Spots & Spot Details) */}
      <ConfirmModal
        isOpen={Boolean(spotToRemove)}
        title="Remove this saved spot?"
        description={
          spotToRemove
            ? `${spotToRemove.name} will be removed from your shortlist. You can save it again anytime.`
            : ''
        }
        confirmLabel="Remove spot"
        cancelLabel="Cancel"
        onConfirm={confirmRemoveSpot}
        onCancel={() => setSpotToRemove(null)}
      />

      {/* Sign Out Confirmation Prompt */}
      <ConfirmModal
        isOpen={showSignOutModal}
        title="Sign out of PasigSpot?"
        description="You will need to sign in again to access your saved shortlist and posted reviews."
        confirmLabel="Sign out"
        cancelLabel="Cancel"
        onConfirm={confirmSignOut}
        onCancel={() => setShowSignOutModal(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </BrowserRouter>
  );
}