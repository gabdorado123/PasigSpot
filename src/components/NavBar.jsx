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
  Menu,
  ShieldCheck,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useFerryAdvisory } from '../data/pasigSpotsStore';

const PUBLIC_VIEW_FLAG = 'pasigspot_admin_public_view';
const PUBLIC_VIEW_EVENT = 'pasigspot:public-view-change';

function BrandLogo() {
  const [imgSrc, setImgSrc] = useState('/PasigSpot app logo.png');
  const [useFallbackSvg, setUseFallbackSvg] = useState(false);

  const handleImgError = () => {
    if (imgSrc === '/PasigSpot app logo.png') {
      setImgSrc('/pasigspot-logo.png');
    } else if (imgSrc === '/pasigspot-logo.png') {
      setImgSrc('/logo.png');
    } else {
      setUseFallbackSvg(true);
    }
  };

  if (!useFallbackSvg) {
    return (
      <img
        src={imgSrc}
        alt="PasigSpot"
        onError={handleImgError}
        className="h-12 sm:h-14 w-auto object-contain transition-transform hover:scale-[1.02]"
      />
    );
  }

  return (
    <div className="flex flex-col items-center leading-none select-none">
      <svg viewBox="0 0 64 52" className="w-11 h-9" aria-hidden="true">
        <circle cx="32" cy="25" r="21" fill="#38BDF8" />
        <path d="M13 27 Q32 17 51 27 L51 35 L13 35 Z" fill="#4ADE80" />
        <rect x="21" y="13" width="6" height="14" rx="1" fill="#FEF08A" />
        <rect x="29" y="9" width="7" height="18" rx="1" fill="#1E3A8A" />
        <rect x="38" y="15" width="6" height="12" rx="1" fill="#FFFFFF" />
        <path
          d="M12 31 Q32 39 52 31 Q46 45 32 45 Q18 45 12 31 Z"
          fill="#0284C7"
        />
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
  const liveAdvisory = useFerryAdvisory();

  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [isAdminPublicView, setIsAdminPublicView] = useState(
    () => sessionStorage.getItem(PUBLIC_VIEW_FLAG) === 'true'
  );

  const dropdownRef = useRef(null);

  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const isLandingPage = cleanPath === '/' || cleanPath === '/landing';
  const isExploreActive =
    cleanPath === '/explore' || cleanPath.startsWith('/spots');
  const isFerryActive = cleanPath === '/ferry';
  const isSavedActive = cleanPath === '/saved';
  const isAdminActive = cleanPath.startsWith('/admin');
  const showAdvisoryBar = cleanPath === '/explore';
  const isAdmin = user?.role === 'Admin';

  // Public directory links stay accessible on all non-admin views.
  // For Admins, shown when previewing the Public Directory.
  const showPublicDirectoryLinks =
    !isAdminActive && (!isAdmin || isAdminPublicView);

  // Hide Explore Spots & Ferry Guide on the landing page only (already linked in hero)
  const showExploreAndFerryLinks = showPublicDirectoryLinks && !isLandingPage;
  const showSavedSpotsLink = showPublicDirectoryLinks && Boolean(user);
  const showAdminNavPill = isAdmin && !isAdminPublicView && !isAdminActive;
  const hasCenterNavItems =
    showExploreAndFerryLinks || showSavedSpotsLink || showAdminNavPill;

  const resolvedAdvisory = advisoryText || liveAdvisory.headline;

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.avatar]);

  useEffect(() => {
    const syncPublicViewFlag = () => {
      setIsAdminPublicView(sessionStorage.getItem(PUBLIC_VIEW_FLAG) === 'true');
    };

    window.addEventListener(PUBLIC_VIEW_EVENT, syncPublicViewFlag);
    window.addEventListener('storage', syncPublicViewFlag);

    return () => {
      window.removeEventListener(PUBLIC_VIEW_EVENT, syncPublicViewFlag);
      window.removeEventListener('storage', syncPublicViewFlag);
    };
  }, []);

  // Automatically clear public directory preview when returning to /admin
  useEffect(() => {
    if (isAdminActive && sessionStorage.getItem(PUBLIC_VIEW_FLAG) === 'true') {
      sessionStorage.removeItem(PUBLIC_VIEW_FLAG);
      setIsAdminPublicView(false);
    }
  }, [isAdminActive]);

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
        setHelpModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setMobileNavOpen(false);
    setHelpModalOpen(false);
  }, [pathname]);

  const handleLogoutClick = () => {
    sessionStorage.removeItem(PUBLIC_VIEW_FLAG);
    setIsAdminPublicView(false);
    setMenuOpen(false);
    setMobileNavOpen(false);
    onLogout?.();
  };

  const handleHelpOrGuideClick = () => {
    setMenuOpen(false);
    setMobileNavOpen(false);
    if (isAdminActive) {
      window.dispatchEvent(new Event('pasigspot:open-admin-guide'));
    } else {
      setHelpModalOpen(true);
    }
  };

  const handleHelpNavigate = (targetPath) => {
    setHelpModalOpen(false);
    if (cleanPath.startsWith('/spots/') && targetPath.startsWith('/spots/')) {
      const plannerEl = document.getElementById('commute-planner');
      if (plannerEl) {
        plannerEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    navigate(targetPath);
  };

  const showProfileImage = Boolean(user?.avatar) && !avatarFailed;

  return (
    <>
      <header className="w-full sticky top-0 z-30 shadow-2xs">
        <nav className="w-full bg-white border-b border-slate-200/90">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-20 flex items-center justify-between gap-4">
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

            {/* Center: Directory Navigation Links */}
            {hasCenterNavItems && (
              <div className="hidden md:flex items-center gap-2 text-sm font-medium">
                {showExploreAndFerryLinks && (
                  <>
                    <Link
                      to="/explore"
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${
                        isExploreActive
                          ? 'bg-[#EEF4F9] text-[#0A2E52] font-semibold'
                          : 'text-slate-600 hover:text-[#0A2E52] hover:bg-slate-50'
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
                      to="/ferry"
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${
                        isFerryActive
                          ? 'bg-[#EEF4F9] text-[#0A2E52] font-semibold'
                          : 'text-slate-600 hover:text-[#0A2E52] hover:bg-slate-50'
                      }`}
                    >
                      <Ship
                        className={`w-4 h-4 ${
                          isFerryActive ? 'text-[#0A2E52]' : 'text-slate-400'
                        }`}
                      />
                      <span>Ferry Guide</span>
                    </Link>
                  </>
                )}

                {showSavedSpotsLink && (
                  <Link
                    to="/saved"
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${
                      isSavedActive
                        ? 'bg-[#EEF4F9] text-[#0A2E52] font-semibold'
                        : 'text-slate-600 hover:text-[#0A2E52] hover:bg-slate-50'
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
                )}

                {showAdminNavPill && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl transition-colors text-[#0A2E52] bg-[#EEF4F9]/70 hover:bg-[#EEF4F9] font-semibold"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Admin</span>
                  </Link>
                )}
              </div>
            )}

            {/* Right: Help / Admin Guide + Auth Buttons or Profile Menu */}
            <div className="flex items-center gap-2.5 shrink-0">
              {!isLandingPage && (
                <button
                  type="button"
                  onClick={handleHelpOrGuideClick}
                  aria-label={
                    isAdminActive ? 'Open Admin Guide' : 'Open Help Center'
                  }
                  className="inline-flex items-center justify-center gap-2 h-10 px-3.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-[#0A2E52] hover:bg-slate-50 text-sm font-medium transition-colors cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="hidden sm:inline">
                    {isAdminActive ? 'Admin Guide' : 'Help'}
                  </span>
                </button>
              )}

              {user ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    aria-expanded={menuOpen}
                    aria-haspopup="menu"
                    className="inline-flex items-center justify-center gap-2.5 h-10 px-3.5 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    {showProfileImage ? (
                      <img
                        src={user.avatar}
                        alt={user.full_name || 'Profile'}
                        onError={() => setAvatarFailed(true)}
                        className="w-7 h-7 rounded-full object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <span className="w-7 h-7 rounded-full bg-[#0A2E52] text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {user.initials || 'GD'}
                      </span>
                    )}
                    <span className="hidden sm:inline font-semibold text-[#0A2E52]">
                      {user.full_name}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform duration-150 shrink-0 ${
                        menuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {menuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 mt-2 w-60 bg-white rounded-xl border border-slate-200/90 shadow-xl p-2 z-50"
                    >
                      <div className="px-3 py-2 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            {isAdmin ? 'Administrator' : 'My Account'}
                          </p>
                          <p className="text-sm font-bold text-[#0A2E52] truncate mt-0.5">
                            {user.full_name}
                          </p>
                        </div>
                        {isAdmin && (
                          <span className="px-2 py-0.5 rounded-md bg-[#EEF4F9] text-[#0A2E52] text-[10px] font-bold uppercase tracking-wider shrink-0">
                            Admin
                          </span>
                        )}
                      </div>

                      <div className="my-1 border-t border-slate-100" />

                      {isAdmin && (
                        <Link
                          to="/admin"
                          role="menuitem"
                          onClick={() => setMenuOpen(false)}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-semibold text-[#0A2E52] bg-[#EEF4F9]/70 hover:bg-[#EEF4F9] transition-colors mb-1"
                        >
                          <ShieldCheck className="w-4 h-4 text-[#1D5B96]" />
                          <span>Admin Dashboard</span>
                        </Link>
                      )}

                      <Link
                        to="/profile"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0A2E52] transition-colors"
                      >
                        <User className="w-4 h-4 text-slate-500" />
                        <span>{isAdmin ? 'Admin Profile' : 'My Profile'}</span>
                      </Link>

                      <Link
                        to="/settings"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0A2E52] transition-colors"
                      >
                        <Settings className="w-4 h-4 text-slate-500" />
                        <span>
                          {isAdmin ? 'Admin Settings' : 'Account Settings'}
                        </span>
                      </Link>

                      <div className="my-1 border-t border-slate-100" />

                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogoutClick}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer text-left"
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
                    className="inline-flex items-center justify-center h-10 px-4 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center justify-center h-10 px-5 text-sm font-medium text-white bg-[#0A2E52] rounded-xl hover:bg-[#07213C] transition-colors"
                  >
                    Sign Up
                  </Link>
                </div>
              )}

              {hasCenterNavItems && (
                <button
                  type="button"
                  onClick={() => setMobileNavOpen((prev) => !prev)}
                  aria-label="Toggle navigation menu"
                  className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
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

          {hasCenterNavItems && mobileNavOpen && (
            <div className="md:hidden bg-white border-t border-slate-100 px-4 sm:px-6 py-3 space-y-1.5">
              {showExploreAndFerryLinks && (
                <>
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
                    to="/ferry"
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                      isFerryActive
                        ? 'bg-[#EEF4F9] text-[#0A2E52] font-semibold'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Ship className="w-4 h-4" />
                    <span>Ferry Guide</span>
                  </Link>
                </>
              )}

              {showSavedSpotsLink && (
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
              )}

              {showAdminNavPill && (
                <Link
                  to="/admin"
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[#EEF4F9]/70 text-[#0A2E52]"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin Dashboard</span>
                </Link>
              )}
            </div>
          )}
        </nav>

        {/* Grounded Static Ferry Advisory Strip (On /explore) */}
        {showAdvisoryBar && (
          <Link
            to="/ferry"
            role="region"
            aria-label="Live commuter and ferry advisory"
            className="block w-full bg-[#0A2E52] hover:bg-[#07213C] text-white text-xs sm:text-[13px] py-2.5 border-t border-white/10 transition-colors"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex items-center gap-2.5 min-w-0">
              <span
                className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"
                aria-hidden="true"
              />
              <Ship className="w-4 h-4 text-sky-300 shrink-0 hidden sm:block" />
              <span className="font-medium truncate">{resolvedAdvisory}</span>
            </div>
          </Link>
        )}
      </header>

      {/* ==================== HOW TO USE PASIGSPOT MODAL ==================== */}
      {helpModalOpen && (
        <div
          onClick={() => setHelpModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="how-to-use-title"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] overflow-y-auto flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[540px] max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 sm:p-7 my-auto"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="how-to-use-title"
                  className="text-xl sm:text-2xl font-bold text-[#0A2E52] tracking-tight"
                >
                  How to use PasigSpot
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                  Follow these three steps to browse destinations, plan a
                  commute, and save places for your visit.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setHelpModalOpen(false)}
                aria-label="Close guide"
                className="w-8 h-8 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 3 Step Cards */}
            <div className="space-y-3 mt-5">
              {/* Step 1 */}
              <div className="rounded-xl bg-[#F4F7FA] border border-slate-200/70 p-4 sm:p-5">
                <h3 className="text-sm sm:text-base font-bold text-[#0A2E52] mb-1.5">
                  1. Browse Pasig destinations
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mb-3.5">
                  Open Explore Spots to search by landmark or barangay, filter
                  by category and entrance fee, or narrow down to
                  ferry-accessible locations. Select View Details to check
                  hours, fees, and current open/closed status.
                </p>
                <button
                  type="button"
                  onClick={() => handleHelpNavigate('/explore')}
                  className="w-full py-2.5 px-4 rounded-xl bg-white border border-slate-200/90 hover:border-[#0A2E52]/30 hover:bg-slate-50 text-xs sm:text-sm font-semibold text-[#0A2E52] inline-flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                >
                  <span>Go to Explore Spots</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Step 2 */}
              <div className="rounded-xl bg-[#F4F7FA] border border-slate-200/70 p-4 sm:p-5">
                <h3 className="text-sm sm:text-base font-bold text-[#0A2E52] mb-1.5">
                  2. Plan your commute
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mb-3.5">
                  On any spot&apos;s detail page, read the verified Paano
                  Pumunta directions or enter your starting point (e.g., MRT
                  Shaw Crossing) in the commute planner for a 3-step ferry or
                  jeepney route and fare estimate.
                </p>
                <button
                  type="button"
                  onClick={() => handleHelpNavigate('/spots/1#commute-planner')}
                  className="w-full py-2.5 px-4 rounded-xl bg-white border border-slate-200/90 hover:border-[#0A2E52]/30 hover:bg-slate-50 text-xs sm:text-sm font-semibold text-[#0A2E52] inline-flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                >
                  <span>Open Commute Planner</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Step 3 */}
              <div className="rounded-xl bg-[#F4F7FA] border border-slate-200/70 p-4 sm:p-5">
                <h3 className="text-sm sm:text-base font-bold text-[#0A2E52] mb-1.5">
                  3. Save spots to your shortlist
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mb-3.5">
                  Sign in to bookmark destinations you plan to visit. Open My
                  Saved Spots anytime to review your shortlist, check operating
                  hours, and view estimated entrance costs.
                </p>
                <button
                  type="button"
                  onClick={() => handleHelpNavigate('/saved')}
                  className="w-full py-2.5 px-4 rounded-xl bg-white border border-slate-200/90 hover:border-[#0A2E52]/30 hover:bg-slate-50 text-xs sm:text-sm font-semibold text-[#0A2E52] inline-flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                >
                  <span>Open My Saved Spots</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Footer Note */}
            <p className="text-xs text-slate-500 leading-relaxed mt-4">
              <span className="font-semibold text-slate-700">Note:</span> You
              can browse all destinations and generate commute routes without an
              account. Sign in only when saving spots or posting reviews.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
