import { useEffect } from 'react';

export default function SignInPromptModal({
  spot,
  onClose,
  onSignIn,
  onCreateAccount,
}) {
  useEffect(() => {
    if (!spot) return;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [spot, onClose]);

  if (!spot) return null;

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-prompt-title"
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[1px] flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[540px] bg-white rounded-3xl shadow-2xl border border-slate-200/80 px-7 py-10 sm:px-11 sm:py-12 text-center"
      >
        <h2
          id="auth-prompt-title"
          className="text-2xl sm:text-[26px] font-bold text-[#0A2E52] tracking-tight"
        >
          Sign in to save this spot
        </h2>

        <p className="text-sm text-slate-500 leading-relaxed mt-3.5 max-w-[400px] mx-auto">
          Keep <span className="font-medium text-slate-700">{spot.name}</span>{' '}
          in your personal shortlist. Sign in or create an account to save
          places for your next Pasig trip.
        </p>

        {/* Primary & Secondary Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-8">
          <button
            type="button"
            onClick={() => onSignIn(spot)}
            className="w-full py-3 px-5 rounded-lg bg-[#0A2E52] hover:bg-[#07213C] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Sign in
          </button>

          <button
            type="button"
            onClick={() => onCreateAccount(spot)}
            className="w-full py-3 px-5 rounded-lg bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 text-sm font-medium transition-colors cursor-pointer"
          >
            Create account
          </button>
        </div>

        {/* Dismiss Link */}
        <button
          type="button"
          onClick={onClose}
          className="mt-6 inline-block text-xs sm:text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
        >
          Not now — continue exploring
        </button>
      </div>
    </div>
  );
}