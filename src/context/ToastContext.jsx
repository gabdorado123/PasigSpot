import {
  useState,
  useCallback,
  useRef,
  useEffect,
} from 'react';
import {
  Check,
  Info,
  AlertTriangle,
  X,
  Bookmark,
} from 'lucide-react';
import { ToastContext } from './toastContextObject';

const BADGE_VARIANTS = {
  success: {
    icon: Check,
    circleBg: 'bg-[#198754]',
    fillIcon: false,
  },
  profile: {
    icon: Check,
    circleBg: 'bg-[#198754]',
    fillIcon: false,
  },
  bookmark: {
    icon: Bookmark,
    circleBg: 'bg-[#0A2E52]',
    fillIcon: true,
  },
  info: {
    icon: Info,
    circleBg: 'bg-[#1D5B96]',
    fillIcon: false,
  },
  warning: {
    icon: AlertTriangle,
    circleBg: 'bg-amber-500',
    fillIcon: false,
  },
  error: {
    icon: X,
    circleBg: 'bg-red-600',
    fillIcon: false,
  },
};

function ToastItem({ toast, onDismiss }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const variant = BADGE_VARIANTS[toast.type] || BADGE_VARIANTS.success;
  const Icon = variant.icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-auto w-full max-w-[420px] bg-white rounded-2xl border border-slate-200/85 shadow-[0_10px_28px_-6px_rgba(15,23,42,0.12)] px-5 py-4 flex items-center gap-4 transition-all duration-200 ease-out ${
        visible && !toast.closing
          ? 'opacity-100 translate-y-0 scale-100'
          : 'opacity-0 -translate-y-3 scale-[0.98]'
      }`}
    >
      {/* Solid Circular Icon Badge */}
      <div
        className={`w-9 h-9 rounded-full ${variant.circleBg} text-white flex items-center justify-center shrink-0`}
      >
        <Icon
          className="w-5 h-5 stroke-[2.75]"
          fill={variant.fillIcon ? 'currentColor' : 'none'}
        />
      </div>

      {/* Title & Subtitle */}
      <div className="min-w-0 flex-1">
        <p className="text-[15px] sm:text-base font-bold text-[#1E293B] leading-snug">
          {toast.title}
        </p>
        {toast.message && (
          <p className="text-xs sm:text-sm text-[#6B7280] mt-0.5 leading-snug">
            {toast.message}
          </p>
        )}
      </div>

      {/* Subtle Dismiss Button */}
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef({});

  const removeToastImmediately = useCallback((id) => {
    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const dismissToast = useCallback(
    (id) => {
      setToasts((prev) =>
        prev.map((item) => (item.id === id ? { ...item, closing: true } : item))
      );
      setTimeout(() => removeToastImmediately(id), 180);
    },
    [removeToastImmediately]
  );

  const showToast = useCallback(
    ({ type = 'success', title, message = '', duration = 3500 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      setToasts((prev) => {
        const trimmed = prev.slice(-2);
        return [...trimmed, { id, type, title, message, closing: false }];
      });

      if (duration > 0) {
        timersRef.current[id] = setTimeout(() => {
          dismissToast(id);
        }, duration);
      }

      return id;
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      Object.values(timers).forEach(clearTimeout);
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}

      {/* Top-Center Floating Notification Stack */}
      <div
        aria-label="Notifications"
        className="fixed top-5 inset-x-0 z-[60] flex flex-col items-center gap-2.5 px-4 pointer-events-none"
      >
        {toasts.map((toast) => (
          <ToastItem
            key={toast.id}
            toast={toast}
            onDismiss={dismissToast}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}