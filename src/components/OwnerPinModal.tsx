import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, Home, Lock, X } from 'lucide-react';
import { OWNER_DEMO_PIN } from '../data/dashboardStore';

interface OwnerPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGoHome: () => void;
  onSuccess: () => void;
}

export function OwnerPinModal({
  isOpen,
  onClose,
  onGoHome,
  onSuccess,
}: OwnerPinModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setPin('');
    setError('');

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 80);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = pin.trim();
    if (cleaned === OWNER_DEMO_PIN) {
      setError('');
      onSuccess();
      return;
    }
    setError('Incorrect PIN. Please enter your authorized 4-digit Owner PIN.');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="owner-pin-modal-title"
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4"
        >
          {/* Animated Backdrop */}
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-[#11100F]/75 backdrop-blur-xs"
          />

          {/* Dialog Card */}
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.985 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-xl border border-[#1E1D1B]/20 bg-[#FAF7F2] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 bg-[#181715] px-5 py-4 text-[#FAF7F2] sm:px-6 sm:py-5">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#E85A34]/45 bg-[#11100F] text-[#E85A34]">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-[#F08A6E] uppercase">
                    OWNER OPERATIONS DASHBOARD
                  </p>
                  <h2
                    id="owner-pin-modal-title"
                    className="mt-0.5 font-serif text-xl font-semibold text-[#FAF7F2]"
                  >
                    Mr. Ehi Osayande Login
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoHome();
                  }}
                  aria-label="Return to Home landing page"
                  className="inline-flex h-9 items-center justify-center gap-1 rounded-md border border-white/20 px-2.5 text-xs font-medium text-[#FAF7F2] hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
                >
                  <Home className="h-3.5 w-3.5 text-[#E85A34]" aria-hidden="true" />
                  <span>Home</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close owner login modal"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/20 text-[#FAF7F2] hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <p className="text-sm leading-relaxed text-[#5C5852]">
                Authorized access only. Enter your 4-digit Owner PIN to manage enquiries, custom
                quotes, Verified Count checklists, and Benin City dispatch coordination.
              </p>

              <div>
                <label
                  htmlFor="owner-portal-pin"
                  className="block text-sm font-semibold text-[#1E1D1B]"
                >
                  Access PIN
                </label>
                <input
                  ref={inputRef}
                  id="owner-portal-pin"
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  autoComplete="one-time-code"
                  placeholder="Enter 4-digit PIN"
                  value={pin}
                  onChange={(event) => {
                    setPin(event.target.value.replace(/[^\d]/g, ''));
                    if (error) setError('');
                  }}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'owner-pin-error' : undefined}
                  className={`mt-1.5 block min-h-[48px] w-full rounded-md border bg-white px-4 py-2.5 text-center font-mono text-lg tracking-[0.35em] text-[#181715] placeholder:font-sans placeholder:text-sm placeholder:tracking-normal placeholder:text-[#5C5852]/60 focus:outline-none focus:ring-2 focus:ring-[#D9421E]/25 ${
                    error
                      ? 'border-red-700 focus:border-red-700'
                      : 'border-[#1E1D1B]/25 focus:border-[#181715]'
                  }`}
                />
                {error && (
                  <p
                    id="owner-pin-error"
                    className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-700"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{error}</span>
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#1E1D1B]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#1E1D1B] hover:bg-[#F4EFE8] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#D9421E] px-6 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C43616] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181715]"
                >
                  Unlock Dashboard
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
