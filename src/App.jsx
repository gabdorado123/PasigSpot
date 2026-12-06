import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { Bookmark, X } from 'lucide-react';
import Navbar from './components/NavBar';
import ConfirmModal from './components/ConfirmModal';
import LandingPage from './pages/LandingPage';
import ExplorePage from './pages/ExplorePage';
import SavedSpotsPage from './pages/SavedSpotsPage';
import SpotDetailsPage from './pages/SpotDetailsPage';
import LoginPage from './pages/LogInPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import NotFoundPage from './pages/NotFoundPage';
import UnauthorizedPage from './pages/UnauthorizedPage';
import { ToastProvider } from './context/ToastContext';
import { useToast } from './context/useToast';
import { getCurrentUser, signOut } from './api/auth';
import {
  addBookmark,
  getBookmarks,
  removeBookmark,
} from './data/bookmarks';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function RequireAuth({ user, checked, children }) {
  const location = useLocation();
  if (!checked) return null;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}

function RequireAdmin({ user, checked, children }) {
  const location = useLocation();
  if (!checked) return null;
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
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [savedIds, setSavedIds] = useState([]);
  const [showSignInModal, setShowSignInModal] = useState(false);
  const [spotToRemove, setSpotToRemove] = useState(null);
  const [showSignOutModal, setShowSignOutModal] = useState(false);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch((error) => {
        if (active) {
          showToast({
            type: 'error',
            title: 'Unable to check your session',
            message: error.message,
          });
        }
      })
      .finally(() => {
        if (active) setAuthChecked(true);
      });

    return () => {
      active = false;
    };
  }, [showToast]);

  useEffect(() => {
    if (!user) {
      setSavedIds([]);
      return undefined;
    }

    let active = true;
    getBookmarks()
      .then((ids) => {
        if (active) setSavedIds(ids);
      })
      .catch((error) => {
        if (active) {
          showToast({
            type: 'error',
            title: 'Unable to load saved spots',
            message: error.message,
          });
        }
      });

    return () => {
      active = false;
    };
  }, [user, showToast]);

  const handleToggleSave = async (spotId, spot) => {
    if (!user) {
      setShowSignInModal(true);
      return;
    }

    try {
      if (savedIds.includes(spotId)) {
        await removeBookmark(spotId);
        setSavedIds((current) => current.filter((id) => id !== spotId));
        setSpotToRemove(null);
        showToast({
          type: 'info',
          title: 'Removed from saved spots',
          message: `${spot?.name || 'This spot'} was removed from your list.`,
        });
      } else {
        await addBookmark(spotId);
        setSavedIds((current) =>
          current.includes(spotId) ? current : [...current, spotId]
        );
        showToast({
          type: 'bookmark',
          title: 'Saved to your list',
          message: `${spot?.name || 'This spot'} was added to your saved spots.`,
        });
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Unable to update saved spots',
        message: error.message,
      });
    }
  };

  const handleRequestRemove = (spot) => {
    setSpotToRemove(spot);
  };

  const confirmRemoveSpot = async () => {
    if (!spotToRemove) return;
    await handleToggleSave(spotToRemove.spot_id, spotToRemove);
  };

  const handleClearAllSaved = async () => {
    try {
      await Promise.all(savedIds.map((spotId) => removeBookmark(spotId)));
      setSavedIds([]);
      showToast({
        type: 'info',
        title: 'Saved list cleared',
        message: 'All tourist spots were removed from your saved list.',
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Unable to clear saved spots',
        message: error.message,
      });
    }
  };

  const handleAuthenticate = (authenticatedUser) => {
    setUser(authenticatedUser);
    setAuthChecked(true);
  };

  const confirmSignOut = async () => {
    try {
      await signOut();
      setShowSignOutModal(false);
      setUser(null);
      setSavedIds([]);
      navigate('/', { replace: true });
      showToast({
        type: 'info',
        title: 'Signed out',
        message: 'You have been signed out of PasigSpot.',
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Unable to sign out',
        message: error.message,
      });
    }
  };

  const isAuthPage =
    location.pathname === '/login' || location.pathname === '/register';

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F8FB]">
      <ScrollToTop />

      {!isAuthPage && (
        <Navbar
          savedCount={savedIds.length}
          user={user}
          isAdminPage={
            user?.role === 'Admin' &&
            location.pathname.startsWith('/admin')
          }
          onLogout={() => setShowSignOutModal(true)}
        />
      )}

      <div className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <LandingPage
                savedIds={savedIds}
                onToggleSave={handleToggleSave}
                onRequestRemove={handleRequestRemove}
              />
            }
          />
          <Route
            path="/explore"
            element={
              <ExplorePage
                savedIds={savedIds}
                onToggleSave={handleToggleSave}
                onRequestRemove={handleRequestRemove}
              />
            }
          />
          <Route
            path="/spots/:id"
            element={
              <SpotDetailsPage
                savedIds={savedIds}
                onToggleSave={handleToggleSave}
                onRequestRemove={handleRequestRemove}
                user={user}
              />
            }
          />
          <Route
            path="/saved"
            element={
              <RequireAuth user={user} checked={authChecked}>
                <SavedSpotsPage
                  savedIds={savedIds}
                  onToggleSave={handleToggleSave}
                  onRequestRemove={handleRequestRemove}
                  onClearAll={handleClearAllSaved}
                />
              </RequireAuth>
            }
          />
          <Route
            path="/login"
            element={
              authChecked && user ? (
                <Navigate
                  to={user.role === 'Admin' ? '/admin' : '/explore'}
                  replace
                />
              ) : (
                <LoginPage onAuthenticate={handleAuthenticate} />
              )
            }
          />
          <Route
            path="/register"
            element={
              authChecked && user ? (
                <Navigate to="/explore" replace />
              ) : (
                <LoginPage onAuthenticate={handleAuthenticate} />
              )
            }
          />
          <Route
            path="/admin/*"
            element={
              <RequireAdmin user={user} checked={authChecked}>
                <AdminDashboardPage user={user} />
              </RequireAdmin>
            }
          />
          <Route
            path="/unauthorized"
            element={<UnauthorizedPage user={user} />}
          />
          <Route
            path="*"
            element={<NotFoundPage isAuthenticated={Boolean(user)} />}
          />
        </Routes>
      </div>

      {showSignInModal && (
        <div
          onClick={() => setShowSignInModal(false)}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setShowSignInModal(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF4F9] text-[#0A2E52]">
              <Bookmark className="h-6 w-6" />
            </div>
            <h2 className="mb-2 text-xl font-bold text-[#0A2E52]">
              Sign in to save spots
            </h2>
            <p className="mb-6 text-sm text-slate-500">
              Create an account to keep a personal list of tourist spots.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowSignInModal(false);
                  navigate('/login');
                }}
                className="rounded-xl bg-[#0A2E52] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#07213C]"
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => setShowSignInModal(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Maybe later
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(spotToRemove)}
        title="Remove this saved spot?"
        description={
          spotToRemove
            ? `${spotToRemove.name} will be removed from your personal list.`
            : ''
        }
        confirmLabel="Remove spot"
        cancelLabel="Cancel"
        onConfirm={confirmRemoveSpot}
        onCancel={() => setSpotToRemove(null)}
      />

      <ConfirmModal
        isOpen={showSignOutModal}
        title="Sign out of PasigSpot?"
        description="You will need to sign in again to access your saved spots."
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
