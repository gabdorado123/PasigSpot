import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import PasigCityscapeBanner from '../components/PasigCityscapeBanner';
import { Spinner } from '../components/LoadingPrimitives';
import { getConfiguredNetworkDelay } from '../data/pasigSpotsStore';
import { useToast } from '../context/useToast';

function AuthBrandLogo() {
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
        className="h-14 w-auto object-contain mx-auto"
      />
    );
  }

  return (
    <div className="flex flex-col items-center leading-none select-none">
      <svg viewBox="0 0 64 52" className="w-14 h-11" aria-hidden="true">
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
      <span className="text-base font-extrabold tracking-tight -mt-0.5">
        <span className="text-[#0A2E52]">Pasig</span>
        <span className="text-[#EAB308]">Spot</span>
      </span>
    </div>
  );
}

function getInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'GD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function resolveModeFromPath(pathname) {
  if (pathname === '/register') return 'register';
  if (pathname === '/forgot-password') return 'forgot';
  return 'signin';
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage({ onAuthenticate }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const [mode, setMode] = useState(() =>
    resolveModeFromPath(location.pathname)
  ); // 'signin' | 'register' | 'admin' | 'forgot'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSlowAuth, setIsSlowAuth] = useState(false);

  const authTimerRef = useRef(null);
  const slowAuthTimerRef = useRef(null);

  const clearAuthTimers = () => {
    if (authTimerRef.current) {
      clearTimeout(authTimerRef.current);
      authTimerRef.current = null;
    }
    if (slowAuthTimerRef.current) {
      clearTimeout(slowAuthTimerRef.current);
      slowAuthTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearAuthTimers();
  }, []);

  useEffect(() => {
    clearAuthTimers();
    setIsSubmitting(false);
    setIsSlowAuth(false);
    setErrorMsg('');
    setResetSent(false);
    setMode((prev) => {
      if (location.pathname === '/register') return 'register';
      if (location.pathname === '/forgot-password') return 'forgot';
      if (
        location.pathname === '/login' &&
        (prev === 'register' || prev === 'forgot')
      ) {
        return 'signin';
      }
      return prev;
    });
  }, [location.pathname]);

  const handleTabSwitch = (nextMode) => {
    if (isSubmitting) return;
    setMode(nextMode);
    setErrorMsg('');
    setResetSent(false);
  };

  const handleFillAdminDemo = () => {
    if (isSubmitting) return;
    setEmail('admin@pasigcity.gov.ph');
    setPassword('admin1234');
    setErrorMsg('');
    setResetSent(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMsg('');
    setResetSent(false);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMsg('Please enter your email address.');
      return;
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (mode !== 'forgot') {
      if (mode === 'register' && !fullName.trim()) {
        setErrorMsg('Please enter your full name to create an account.');
        return;
      }

      if (!password.trim() || password.trim().length < 4) {
        setErrorMsg('Please enter a password (at least 4 characters).');
        return;
      }
    }

    setIsSubmitting(true);
    setIsSlowAuth(false);

    const authDelay = Math.max(450, Math.min(getConfiguredNetworkDelay(), 2500));

    slowAuthTimerRef.current = setTimeout(() => {
      setIsSlowAuth(true);
    }, 1500);

    authTimerRef.current = setTimeout(() => {
      clearAuthTimers();
      setIsSubmitting(false);
      setIsSlowAuth(false);

      if (mode === 'forgot') {
        setResetSent(true);
        showToast({
          type: 'success',
          title: 'Reset Link Sent',
          message: `Password recovery instructions sent to ${trimmedEmail}.`,
        });
        return;
      }

      const isAdminLogin = mode === 'admin';

      const derivedName = isAdminLogin
        ? 'Pasig Tourism Admin'
        : mode === 'register'
        ? fullName.trim()
        : trimmedEmail.toLowerCase().includes('gabriel')
        ? 'Gabriel Dorado'
        : trimmedEmail
            .split('@')[0]
            .replace(/[._-]+/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase());

      const userPayload = {
        full_name: derivedName,
        name: derivedName,
        initials: getInitials(derivedName),
        email: trimmedEmail,
        role: isAdminLogin ? 'Admin' : 'Visitor',
      };

      if (onAuthenticate) {
        onAuthenticate(userPayload);
      }

      const requestedFrom = location.state?.from?.pathname;
      const targetDestination = isAdminLogin
        ? '/admin'
        : requestedFrom && requestedFrom !== '/login'
        ? requestedFrom
        : '/explore';

      navigate(targetDestination, { replace: true });
    }, authDelay);
  };

  const handleContinueAsGuest = () => {
    if (isSubmitting) return;
    navigate('/explore');
  };

  const submitButtonLabel = isSubmitting
    ? mode === 'register'
      ? 'Creating account...'
      : mode === 'admin'
      ? 'Verifying admin credentials...'
      : mode === 'forgot'
      ? 'Sending reset link...'
      : 'Signing in...'
    : mode === 'register'
    ? 'Create Account'
    : mode === 'admin'
    ? 'Sign In as Administrator'
    : mode === 'forgot'
    ? 'Send Reset Link'
    : 'Sign In';

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-[#F4F9FE] via-[#EAF3FC] to-[#DCEBFA] flex flex-col items-center justify-center px-4 py-10 overflow-hidden">
      {/* Decorative Soft Flowing Background Waves */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none select-none z-0 opacity-70"
      >
        <path
          d="M280,0 C190,260 440,560 220,900 L0,900 L0,0 Z"
          fill="#FFFFFF"
          opacity="0.45"
        />
        <path
          d="M1120,0 C1020,300 1240,600 1050,900 L1440,900 L1440,0 Z"
          fill="#FFFFFF"
          opacity="0.45"
        />
      </svg>

      {/* Bottom Pasig Cityscape & Cable-Stayed Bridge Artwork */}
      <div className="fixed inset-x-0 bottom-0 z-0 pointer-events-none">
        <PasigCityscapeBanner className="h-28 sm:h-36 lg:h-44 opacity-95" />
      </div>

      {/* Centered White Auth Card */}
      <div className="relative z-10 w-full max-w-[432px] bg-white/95 backdrop-blur-xs rounded-xl border border-slate-200/90 shadow-xl px-6 sm:px-8 py-8">
        {/* Top Logo & Header */}
        <div className="text-center mb-6">
          <Link to="/" className="inline-block mb-3">
            <AuthBrandLogo />
          </Link>

          <h1 className="text-2xl font-bold text-[#0A2E52] tracking-tight">
            {mode === 'register'
              ? 'Create a PasigSpot Account'
              : mode === 'admin'
              ? 'Tourism Office Sign In'
              : mode === 'forgot'
              ? 'Reset Your Password'
              : 'Sign in to PasigSpot'}
          </h1>

          <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed max-w-xs mx-auto">
            {mode === 'register'
              ? 'Save Pasig destinations to your shortlist and tally entrance costs before your visit.'
              : mode === 'admin'
              ? 'Sign in with your Pasig City Cultural Affairs & Tourism credentials.'
              : mode === 'forgot'
              ? 'Enter the email address linked to your account to receive a reset link.'
              : 'Access your saved destinations, commute preferences, and posted reviews.'}
          </p>
        </div>

        {/* Segmented Sign In / Create Account Tabs */}
        {(mode === 'signin' || mode === 'register') && (
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F1F5F9] border border-slate-200/70 mb-6">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleTabSwitch('signin')}
              className={`py-2 rounded-lg text-xs sm:text-sm transition-all cursor-pointer disabled:opacity-60 ${
                mode === 'signin'
                  ? 'bg-white text-[#0A2E52] font-semibold shadow-2xs'
                  : 'text-slate-500 hover:text-[#0A2E52] font-medium'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleTabSwitch('register')}
              className={`py-2 rounded-lg text-xs sm:text-sm transition-all cursor-pointer disabled:opacity-60 ${
                mode === 'register'
                  ? 'bg-white text-[#0A2E52] font-semibold shadow-2xs'
                  : 'text-slate-500 hover:text-[#0A2E52] font-medium'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        {/* Quick Demo Autofill in Admin Mode */}
        {mode === 'admin' && (
          <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-[#EEF4F9] border border-[#DCE8F5] flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-[#0A2E52]">
              Demo Tourism Desk access
            </span>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleFillAdminDemo}
              className="text-xs font-bold text-[#1D5B96] hover:text-[#0A2E52] hover:underline cursor-pointer disabled:opacity-60"
            >
              Fill Demo Credentials
            </button>
          </div>
        )}

        {/* Error / Success / Slow Signal Feedback */}
        {errorMsg && (
          <div
            role="alert"
            className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-600"
          >
            {errorMsg}
          </div>
        )}

        {isSlowAuth && isSubmitting && (
          <div
            role="status"
            aria-live="polite"
            className="mb-4 px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-medium text-amber-800"
          >
            Weak signal detected — still verifying your request...
          </div>
        )}

        {resetSent && (
          <div
            role="status"
            className="mb-4 px-3.5 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Password reset instructions sent to {email.trim()}.</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {mode === 'register' && (
            <div>
              <label
                htmlFor="auth-fullname"
                className="block text-xs font-bold text-[#0A2E52] mb-1.5"
              >
                Full Name
              </label>
              <input
                id="auth-fullname"
                type="text"
                autoComplete="name"
                disabled={isSubmitting}
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="e.g., Gabriel Dorado"
                className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-300 rounded-xl placeholder-slate-400 focus:outline-none focus:border-[#0A2E52] focus:ring-2 focus:ring-[#0A2E52]/10 disabled:opacity-60"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-bold text-[#0A2E52] mb-1.5"
            >
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              disabled={isSubmitting}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errorMsg) setErrorMsg('');
                if (resetSent) setResetSent(false);
              }}
              placeholder={
                mode === 'admin'
                  ? 'admin@pasigcity.gov.ph'
                  : 'Enter your email address'
              }
              className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-300 rounded-xl placeholder-slate-400 focus:outline-none focus:border-[#0A2E52] focus:ring-2 focus:ring-[#0A2E52]/10 disabled:opacity-60"
            />
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="auth-password"
                  className="text-xs font-bold text-[#0A2E52]"
                >
                  Password
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleTabSwitch('forgot')}
                    className="text-xs font-semibold text-[#1D5B96] hover:text-[#0A2E52] hover:underline cursor-pointer disabled:opacity-60"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>

              <div className="relative flex items-center">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={
                    mode === 'register' ? 'new-password' : 'current-password'
                  }
                  disabled={isSubmitting}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Enter your password"
                  className="w-full pl-3.5 pr-10 py-2.5 text-sm text-slate-800 bg-white border border-slate-300 rounded-xl placeholder-slate-400 focus:outline-none focus:border-[#0A2E52] focus:ring-2 focus:ring-[#0A2E52]/10 disabled:opacity-60"
                />
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 text-slate-400 hover:text-[#0A2E52] cursor-pointer disabled:opacity-60"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="w-full py-3 px-4 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer mt-1 inline-flex items-center justify-center gap-2 disabled:opacity-75 disabled:cursor-not-allowed"
          >
            {isSubmitting && (
              <Spinner size="sm" variant="white" label={submitButtonLabel} />
            )}
            <span>{submitButtonLabel}</span>
          </button>
        </form>

        {/* Back to Sign In when in Forgot or Admin mode */}
        {(mode === 'forgot' || mode === 'admin') && (
          <div className="mt-5 text-center">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleTabSwitch('signin')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A2E52] hover:underline cursor-pointer disabled:opacity-60"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Visitor Sign In
            </button>
          </div>
        )}

        {/* Tourism Administrator Section */}
        {mode !== 'admin' && mode !== 'forgot' && (
          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs font-bold text-[#0A2E52]">
              Pasig City Tourism Office
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5 mb-3">
              Staff sign-in for directory and advisory management.
            </p>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleTabSwitch('admin')}
              className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 text-[#0A2E52] border border-slate-300 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              <ShieldCheck className="w-4 h-4 text-[#0A2E52]" />
              <span>Admin Login</span>
            </button>
          </div>
        )}

        {/* Continue as Guest */}
        <div className="mt-5 text-center">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleContinueAsGuest}
            className="text-xs sm:text-sm font-semibold text-[#0A2E52] hover:underline cursor-pointer disabled:opacity-60"
          >
            Continue as Guest
          </button>
        </div>
      </div>
    </div>
  );
}