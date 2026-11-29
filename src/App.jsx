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
import LoginPage from './pages/LoginPage';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();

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

  const isAuthPage =
    location.pathname === '/login' || location.pathname === '/register';

  useEffect(() => {
    if (!user && location.pathname !== '/' && !isAuthPage) {
      navigate('/', { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

    setSavedIds((prev) =>
      prev.includes(spotId)
        ? prev.filter((id) => id !== spotId)
        : [...prev, spotId]
    );
  };

  const handleLogout = () => {
    setUser(null);
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <ScrollToTop />

      {!isAuthPage && (
        <Navbar
          savedCount={user ? savedIds.length : 0}
          user={user}
          onLogout={handleLogout}
        />
      )}

      <div className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              user ? (
                <Navigate to="/explore" replace />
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

          <Route
            path="/saved"
            element={
              <SavedSpotsPage
                savedIds={user ? savedIds : []}
                onToggleSave={handleToggleSave}
              />
            }
          />

          <Route
            path="/spots/:id"
            element={
              <SpotDetailsPage
                savedIds={user ? savedIds : []}
                onToggleSave={handleToggleSave}
              />
            }
          />

          <Route
            path="/login"
            element={
              user ? (
                <Navigate to="/explore" replace />
              ) : (
                <LoginPage onAuthenticate={(newUser) => setUser(newUser)} />
              )
            }
          />

          <Route
            path="/register"
            element={
              user ? (
                <Navigate to="/explore" replace />
              ) : (
                <LoginPage onAuthenticate={(newUser) => setUser(newUser)} />
              )
            }
          />

          <Route
            path="*"
            element={<Navigate to={user ? '/explore' : '/'} replace />}
          />
        </Routes>
      </div>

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

            <div className="w-12 h-12 rounded-2xl bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center mx-auto mb-4">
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
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}