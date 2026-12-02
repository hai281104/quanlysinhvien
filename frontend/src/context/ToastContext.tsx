import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { CheckCircle, Info, WarningCircle, X } from '@phosphor-icons/react';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  variant: ToastVariant;
  message: string;
}

interface ToastContextValue {
  notify: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, variant: ToastVariant = 'info') => {
      const id = nextId++;
      setToasts((prev) => [...prev.slice(-3), { id, variant, message }]);
      window.setTimeout(() => {
        dismiss(id);
      }, 4500);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
      >
        {toasts.map((toast) => {
          const borderClass =
            toast.variant === 'success'
              ? 'border-success-rule'
              : toast.variant === 'error'
                ? 'border-error-rule'
                : 'border-rule-2';

          const Icon =
            toast.variant === 'success'
              ? CheckCircle
              : toast.variant === 'error'
                ? WarningCircle
                : Info;

          const iconColor =
            toast.variant === 'success'
              ? 'text-success'
              : toast.variant === 'error'
                ? 'text-error'
                : 'text-ink-2';

          return (
            <div
              key={toast.id}
              role="status"
              className={`stock-sheet pointer-events-auto flex items-start gap-3 border px-4 py-3 text-ink transition-opacity ${borderClass}`}
            >
              <Icon size={20} weight="fill" className={`mt-0.5 shrink-0 ${iconColor}`} aria-hidden="true" />
              <p className="flex-1 text-sm leading-relaxed font-medium">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Đóng thông báo"
                className="icon-hit rounded-input p-0.5 text-muted transition-colors hover:bg-paper-2 hover:text-ink"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast phải được dùng bên trong ToastProvider');
  return ctx;
}
