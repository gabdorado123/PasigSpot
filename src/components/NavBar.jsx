import { useState, useEffect, useRef } from 'react';
import {
  Compass,
  Bookmark,
  Ship,
  ChevronDown,
  User,
  Settings,
  HelpCircle,
  LogOut,
  X,
  ArrowRight,
  CheckCircle2,
  Menu,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

function BrandLogo() {
  const [imgSrc, setImgSrc] = useState('/pasigspot-logo.png');
  const [useFallbackSvg, setUseFallbackSvg] = useState(false);

  const handleImgError = () => {
    if (imgSrc === '/pasigspot-logo.png') {
      setImgSrc('/logo.png');
    } else {
      setUseFallbackSvg(true);
    }
  };

  if (!useFallbackSvg) {
    return (
      <img
        src="/PasigSpot app logo.png"        
        alt="PasigSpot"
        onError={handleImgError}
        className="h-12 sm:h-14 w-auto object-contain transition-transform hover:scale-[1.02]"
      />
    );
  }

  return (
    <div className="flex flex-col items-center leading-none select-none">
      <svg
        viewBox="0 0 64 52"
        className="w-11 h-9"
        aria-hidden="true"
      >
        <circle cx="32" cy="25" r="21" fill="#38BDF8" />
        <path d="M13 27 Q32 17 51 27 L51 35 L13 35 Z" fill="#4ADE80" />
        <rect x="21" y="13" width="6" height="14" rx="1" fill="#FEF08A" />
        <rect x="29" y="9" width="7" height="18" rx="1" fill="#1E3A8A" />
        <rect x="38" y="15" width="6" height="12" rx="1" fill="#FFFFFF" />
        <path d="M12 31 Q32 39 52 31 Q46 45 32 45 Q18 45 12 31 Z" fill="#0284C7" />
        <path d="M26 28 H38 V43 L32 39 L26 43 Z" fill="#FACC15" />
      </svg>
      <span className="text-[13px] font-extrabold tracking-tight -mt-0.5">
        <span className="text-[#0A2E52]">Pasig</span>
        <span className="text-[#EAB308]">Spot</span>
      </span>
    </div>
  );
}

export default function Navbar({
  savedCount = 3,
  user = null,
  onLogout,
  advisoryText,
}) {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [passwordResetSent, setPasswordResetSent] = useState(false);

  const dropdownRef = useRef(null);

  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const isLandingPage = cleanPath === '/' || cleanPath === '/landing';
  const isExploreActive =
    cleanPath === '/explore' || cleanPath.startsWith('/spots');
  const isSavedActive = cleanPath === '/saved';
  const showAdvisoryBar = !isLandingPage && cleanPath === '/explore';

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setMobileNavOpen(false);
        setActiveModal(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setMobileNavOpen(false);
  }, [pathname]);

  const openModal = (modalName) => {
    setMenuOpen(false);
    setMobileNavOpen(false);
    setActiveModal(modalName);
  };

  const handleConfirmLogout = () => {
    setActiveModal(null);
    if (onLogout) onLogout();
    navigate('/');
  };

  const handleHelpNavigate = (targetPath) => {
    setActiveModal(null);
    navigate(targetPath);
  };

  return (
    <>
      <header className="w-full sticky top-0 z-30 shadow-2xs">
        <nav className="w-full bg-white border-b border-slate-200/90">
          <div className="w-full px-6 lg:px-12 h-20 flex items-center justify-between gap-4">
            {/* Left: PasigSpot Logo + Civic Subtitle */}
            <Link to="/" className="flex items-center gap-3.5 py-1 shrink-0">
              <BrandLogo />
              <div className="hidden sm:block leading-tight">
                <p className="text-xs font-bold tracking-wide text-[#0A2E52] uppercase">
                  Pasig City
                </p>
                <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                  Commuter &amp; Travel Directory
                </p>
              </div>
            </Link>

            {/* Center: Original Pill Directory Tabs (Hidden on Landing Page) */}
            {!isLandingPage && (
              <div className="hidden md:flex items-center gap-3 text-sm font-medium">
                <Link
                  to="/explore"
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${
                    isExploreActive
                      ? 'bg-[#EEF4F9] text-[#0A2E52] font-semibold'
                      : 'text-slate-500 hover:text-[#0A2E52] hover:bg-slate-50'
                  }`}
                >
                  <Compass
                    className={`w-4 h-4 ${
                      isExploreActive ? 'text-[#0A2E52]' : 'text-slate-400'
                    }`}
                  />
                  <span>Explore Spots</span>
                </Link>

                <Link
                  to="/saved"
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${
                    isSavedActive
                      ? 'bg-[#EEF4F9] text-[#0A2E52] font-semibold'
                      : 'text-slate-500 hover:text-[#0A2E52] hover:bg-slate-50'
                  }`}
                >
                  <Bookmark
                    className={`w-4 h-4 ${
                      isSavedActive
                        ? 'text-[#0A2E52] fill-[#0A2E52]'
                        : 'text-slate-400'
                    }`}
                  />
                  <span>My Saved Spots</span>
                  <span
                    className={`px-2 py-0.5 text-xs font-semibold rounded-md transition-colors ${
                      isSavedActive
                        ? 'bg-[#0A2E52] text-white'
                        : 'bg-[#EEF4F9] text-[#0A2E52]'
                    }`}
                  >
                    {savedCount}
                  </span>
                </Link>
              </div>
            )}

            {/* Right: Help (Inner Pages) + Auth Buttons or Profile Menu */}
            <div className="flex items-center gap-3 shrink-0">
              {!isLandingPage && (
                <button
                  type="button"
                  onClick={() => openModal('help')}
                  aria-label="Open Help Center"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-[#0A2E52] hover:bg-slate-50 text-sm font-medium transition-colors cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4 text-slate-500" />
                  <span className="hidden sm:inline">Help</span>
                </button>
              )}

              {user ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    aria-expanded={menuOpen}
                    aria-haspopup="menu"
                    className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-full bg-[#0A2E52] text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {user.initials || 'GD'}
                    </span>
                    <span className="hidden sm:inline font-semibold text-[#0A2E52]">
                      {user.full_name}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${
                        menuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {menuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-slate-200/90 shadow-xl p-2 z-50"
                    >
                      <div className="px-3 py-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          My Account
                        </p>
                        <p className="text-sm font-bold text-[#0A2E52] truncate mt-0.5">
                          {user.full_name}
                        </p>
                      </div>

                      <div className="my-1 border-t border-slate-100" />

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => openModal('profile')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0A2E52] transition-colors cursor-pointer text-left"
                      >
                        <User className="w-4 h-4 text-slate-500" />
                        <span>My Profile</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => openModal('settings')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0A2E52] transition-colors cursor-pointer text-left"
                      >
                        <Settings className="w-4 h-4 text-slate-500" />
                        <span>Account Settings</span>
                      </button>

                      <div className="my-1 border-t border-slate-100" />

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => openModal('logout')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2.5">
                  <Link
                    to="/login"
                    className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/register"
                    className="px-5 py-2 text-sm font-medium text-white bg-[#0A2E52] rounded-xl hover:bg-[#07213C] transition-colors"
                  >
                    Sign Up
                  </Link>
                </div>
              )}

              {!isLandingPage && (
                <button
                  type="button"
                  onClick={() => setMobileNavOpen((prev) => !prev)}
                  aria-label="Toggle navigation menu"
                  className="md:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {mobileNavOpen ? (
                    <X className="w-5 h-5" />
                  ) : (
                    <Menu className="w-5 h-5" />
                  )}
                </button>
              )}
            </div>
          </div>

          {!isLandingPage && mobileNavOpen && (
            <div className="md:hidden bg-white border-t border-slate-100 px-6 py-3 space-y-1.5">
              <Link
                to="/explore"
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                  isExploreActive
                    ? 'bg-[#EEF4F9] text-[#0A2E52] font-semibold'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Compass className="w-4 h-4" />
                <span>Explore Spots</span>
              </Link>

              <Link
                to="/saved"
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                  isSavedActive
                    ? 'bg-[#EEF4F9] text-[#0A2E52] font-semibold'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Bookmark className="w-4 h-4" />
                  <span>My Saved Spots</span>
                </span>
                <span className="px-2 py-0.5 text-xs font-semibold rounded-md bg-white text-[#0A2E52] border border-slate-200">
                  {savedCount}
                </span>
              </Link>
            </div>
          )}
        </nav>

       {/* Live Ferry Advisory Marquee (Only on /explore, Hidden on Landing Page) */}
        {showAdvisoryBar && (
          <div
            role="region"
            aria-label="Live commuter and ferry advisory"
            className="w-full bg-[#0A2E52] text-white text-xs sm:text-sm py-2.5 overflow-hidden border-t border-white/10"
          >
            <div className="animate-pasig-marquee gap-2.5">
              <Ship className="w-4 h-4 text-sky-300 shrink-0" />
              <span className="font-medium tracking-wide">
                {advisoryText ||
                  'Live Ferry Advisory: MMDA Pasig River Ferry Operating (7:00 AM – 5:30 PM, Mon–Sat • Free Ride with Valid ID)'}
              </span>
            </div>
          </div>
        )}
      </header>

      {/* ==================== MODAL 1: MY PROFILE ==================== */}
      {activeModal === 'profile' && user && (
        <div
          onClick={() => setActiveModal(null)}
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] bg-white rounded-2xl shadow-2xl border border-slate-200 p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#0A2E52]">My Profile</h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-3 pb-5 border-b border-slate-100">
              <div className="w-11 h-11 rounded-full bg-[#0A2E52] text-white font-bold flex items-center justify-center">
                {user.initials || 'GD'}
              </div>
              <div>
                <p className="text-sm font-bold text-[#0A2E52]">
                  {user.full_name}
                </p>
                <p className="text-xs text-slate-500">
                  {user.email || 'gabriel@gmail.com'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleHelpNavigate('/saved')}
              className="mt-5 w-full py-2.5 px-4 rounded-lg bg-[#0A2E52] text-white text-sm font-medium cursor-pointer"
            >
              View My Saved Spots
            </button>
          </div>
        </div>
      )}

      {/* ==================== MODAL 2: ACCOUNT SETTINGS ==================== */}
      {activeModal === 'settings' && user && (
        <div
          onClick={() => setActiveModal(null)}
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] bg-white rounded-2xl shadow-2xl border border-slate-200 p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#0A2E52]">
                Account Settings
              </h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {passwordResetSent ? (
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Password reset link sent to {user.email}.</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setPasswordResetSent(true)}
                className="w-full py-2.5 px-4 rounded-lg bg-[#0A2E52] text-white text-sm font-medium cursor-pointer"
              >
                Reset password
              </button>
            )}
          </div>
        </div>
      )}

      {/* ==================== MODAL 3: HELP CENTER ==================== */}
      {activeModal === 'help' && (
        <div
          onClick={() => setActiveModal(null)}
          className="fixed inset-0 z-50 bg-slate-900/50 overflow-y-auto flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[500px] bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 my-auto"
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <h2 className="text-xl font-bold text-[#0A2E52]">
                  Help Center
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Find spots, plan your trip, and keep favorite spots together.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="border border-slate-200 rounded-xl p-4">
                <h3 className="text-sm font-bold text-[#0A2E52] mb-1">
                  Find destinations
                </h3>
                <p className="text-xs text-slate-500 mb-3">
                  Browse by directory, search, and category. Filter to open
                  spots when needed.
                </p>
                <button
                  type="button"
                  onClick={() => handleHelpNavigate('/explore')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0A2E52] cursor-pointer"
                >
                  Explore spots <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="border border-slate-200 rounded-xl p-4">
                <h3 className="text-sm font-bold text-[#0A2E52] mb-1">
                  Manage your shortlist
                </h3>
                <p className="text-xs text-slate-500 mb-3">
                  Use the bookmark icon to save a spot and revisit My Saved
                  Spots anytime.
                </p>
                <button
                  type="button"
                  onClick={() => handleHelpNavigate('/saved')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0A2E52] cursor-pointer"
                >
                  My Saved Spots <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL 4: LOGOUT CONFIRMATION ==================== */}
      {activeModal === 'logout' && (
        <div
          onClick={() => setActiveModal(null)}
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[400px] bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 text-center"
          >
            <h2 className="text-lg font-bold text-[#0A2E52] mb-2">
              Log out of PasigSpot?
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              You can sign in again anytime to view your saved spots.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleConfirmLogout}
                className="py-2.5 px-4 rounded-lg bg-[#0A2E52] text-white text-sm font-medium cursor-pointer"
              >
                Logout
              </button>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="py-2.5 px-4 rounded-lg bg-white text-slate-600 border border-slate-200 text-sm font-medium cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}