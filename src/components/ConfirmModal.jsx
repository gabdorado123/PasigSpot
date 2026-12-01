import { useEffect } from 'react';

export default function ConfirmModal({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onCancel?.();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onCancel}
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-xl w-full max-w-[440px] px-7 py-11 sm:px-9 sm:py-12 text-center"
      >
        <h2
          id="confirm-modal-title"
          className="text-xl sm:text-[22px] font-bold text-[#0A2E52] tracking-tight"
        >
          {title}
        </h2>

        {description && (
          <p className="mt-3 text-xs sm:text-sm text-slate-500 leading-relaxed max-w-[330px] mx-auto">
            {description}
          </p>
        )}

        <div className="mt-7 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onConfirm}
            className="py-2.5 px-4 rounded-lg bg-[#002D62] hover:bg-[#0A2E52] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            {confirmLabel}
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="py-2.5 px-4 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}