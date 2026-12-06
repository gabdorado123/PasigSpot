import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PasigCityscapeBanner from '../components/PasigCityscapeBanner';
import { useToast } from '../context/useToast';
import { registerAccount, signIn } from '../api/auth';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const fieldClassName =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0A2E52] focus:outline-none focus:ring-2 focus:ring-[#0A2E52]/10';

export default function LoginPage({ onAuthenticate }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isRegister = location.pathname === '/register';
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setErrorMessage('Enter a valid email address.');
      return;
    }

    if (isRegister && (!firstName.trim() || !lastName.trim())) {
      setErrorMessage('Enter your first and last name.');
      return;
    }
    if (password.length < (isRegister ? 8 : 1)) {
      setErrorMessage(
        isRegister
          ? 'Password must be at least 8 characters.'
          : 'Enter your password.'
      );
      return;
    }

    const name = [
      firstName.trim(),
      middleName.trim(),
      lastName.trim(),
    ]
      .filter(Boolean)
      .join(' ');

    try {
      const user = isRegister
        ? await registerAccount({ name, email: cleanEmail, password })
        : await signIn({ email: cleanEmail, password });
      onAuthenticate(user);
      showToast({
        type: 'success',
        title: `Welcome, ${(user.full_name || user.name).split(/\s+/)[0]}!`,
        message:
          user.role === 'Admin'
            ? 'Signed in to the PasigSpot administrator page.'
            : 'You are now signed in to PasigSpot.',
      });

      const previousPage = location.state?.from?.pathname;
      navigate(
        user.role === 'Admin'
          ? '/admin'
          : previousPage && previousPage !== '/login'
          ? previousPage
          : '/explore',
        { replace: true }
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to sign in.'
      );
    }
  };

  return (
    <main className="relative flex min-h-[calc(100vh-5rem)] w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#F4F9FE] via-[#EAF3FC] to-[#DCEBFA] px-4 py-10">
      <div className="pointer-events-none absolute inset-x-0 bottom-0">
        <PasigCityscapeBanner className="h-28 opacity-95 sm:h-36 lg:h-44" />
      </div>

      <section className="relative z-10 w-full max-w-[432px] rounded-xl border border-slate-200/90 bg-white/95 px-6 py-8 shadow-xl backdrop-blur-xs sm:px-8">
        <div className="mb-6 text-center">
          <Link to="/" className="mb-3 inline-block">
            <img
              src="/images/pasigspot-logo.png"
              alt="PasigSpot"
              className="mx-auto h-14 w-auto object-contain"
            />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-[#0A2E52]">
            {isRegister ? 'Create a PasigSpot Account' : 'Sign in to PasigSpot'}
          </h1>
          <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-slate-500 sm:text-sm">
            {isRegister
              ? 'Save Pasig tourist spots to your personal list.'
              : 'Access your saved tourist spots and reviews.'}
          </p>
        </div>

        {errorMessage && (
          <p
            role="alert"
            className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600"
          >
            {errorMessage}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-bold text-[#0A2E52]">
                First name *
                <input
                  required
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  className={`${fieldClassName} mt-1.5`}
                  placeholder="First name"
                />
              </label>
              <label className="text-xs font-bold text-[#0A2E52]">
                Middle name (optional)
                <input
                  autoComplete="additional-name"
                  value={middleName}
                  onChange={(event) => setMiddleName(event.target.value)}
                  className={`${fieldClassName} mt-1.5`}
                  placeholder="Middle name"
                />
              </label>
              <label className="text-xs font-bold text-[#0A2E52] sm:col-span-2">
                Last name *
                <input
                  required
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  className={`${fieldClassName} mt-1.5`}
                  placeholder="Last name"
                />
              </label>
            </div>
          )}

          <label className="block text-xs font-bold text-[#0A2E52]">
            Email address
            <input
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={`${fieldClassName} mt-1.5`}
              placeholder="Enter your email address"
            />
          </label>

          <label className="block text-xs font-bold text-[#0A2E52]">
            Password
            <input
              required
              type="password"
              minLength={isRegister ? 8 : undefined}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={`${fieldClassName} mt-1.5`}
              placeholder="Enter your password"
            />
          </label>

          <button
            type="submit"
            className="mt-1 w-full rounded-xl bg-[#0A2E52] px-4 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#07213C]"
          >
            {isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-500">
          {isRegister ? 'Already have an account?' : 'New to PasigSpot?'}{' '}
          <Link
            to={isRegister ? '/login' : '/register'}
            className="font-semibold text-[#0A2E52] hover:underline"
          >
            {isRegister ? 'Sign in' : 'Create account'}
          </Link>
        </p>
        {!isRegister && (
          <Link
            to="/explore"
            className="mt-4 block text-center text-xs font-semibold text-[#0A2E52] hover:underline"
          >
            Continue browsing as guest
          </Link>
        )}
      </section>
    </main>
  );
}
