import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { CircleNotch, WarningCircle } from '@phosphor-icons/react';
import type { StudentStatus } from '../../types/api';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: 'ctrl-btn--primary',
  secondary: 'ctrl-btn--primary',
  outline: 'ctrl-btn--card',
  ghost: 'ctrl-btn--ghost',
  danger: 'ctrl-btn--danger',
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'ctrl-btn--sm',
  md: 'ctrl-btn--md',
  lg: 'ctrl-btn--lg',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`ctrl-btn ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]} ${className}`}
      {...props}
    >
      {loading && <CircleNotch size={16} className="animate-spin keep-motion" aria-hidden="true" />}
      {children}
    </button>
  );
}

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string | null;
  hint?: string;
  children: ReactNode;
  className?: string;
}

export function Field({ id, label, required, error, hint, children, className = '' }: FieldProps) {
  return (
    <div className={`space-y-1 ${className}`}>
      <label htmlFor={id} className="block text-xs font-medium text-ink">
        {label}
        {required && (
          <span className="ml-0.5 text-error" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="flex items-center gap-1 text-xs font-medium text-error">
          <WarningCircle size={13} weight="fill" className="shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p className="text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export function Input({ hasError, className = '', ...props }: InputProps) {
  return (
    <input
      aria-invalid={hasError || undefined}
      className={`field-control ${className}`}
      {...props}
    />
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export function Select({ hasError, className = '', children, ...props }: SelectProps) {
  return (
    <select
      aria-invalid={hasError || undefined}
      className={`field-control ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export function Textarea({ hasError, className = '', ...props }: TextareaProps) {
  return (
    <textarea
      aria-invalid={hasError || undefined}
      className={`field-control min-h-24 resize-y ${className}`}
      {...props}
    />
  );
}

export function Alert({
  variant = 'error',
  title,
  children,
  className = '',
}: {
  variant?: 'error' | 'warning' | 'info' | 'success';
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const styles = {
    error: 'border-error-rule bg-error-surface text-error',
    warning: 'border-warn-rule bg-warn-surface text-warn',
    info: 'border-info-rule bg-info-surface text-info',
    success: 'border-success-rule bg-success-surface text-success',
  }[variant];

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`rounded-input border px-4 py-3 text-sm leading-relaxed ${styles} ${className}`}
    >
      {title && <p className="mb-0.5 font-semibold">{title}</p>}
      <div className="text-ink">{children}</div>
    </div>
  );
}

export function Badge({
  children,
  className = 'text-ink-2',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${className}`}
    >
      {children}
    </span>
  );
}

export function StatusTag({ status }: { status: StudentStatus }) {
  const tone =
    status === 'Đang học'
      ? 'text-success'
      : status === 'Bảo lưu'
        ? 'text-warn'
        : status === 'Đã tốt nghiệp'
          ? 'text-paid'
          : status === 'Thôi học'
            ? 'text-error'
            : 'text-muted';

  return (
    <span className={`text-xs font-medium whitespace-nowrap ${tone}`}>
      {status}
    </span>
  );
}

export function ActiveTag({ active }: { active: 0 | 1 | boolean }) {
  return (
    <span
      className={`text-xs font-medium whitespace-nowrap ${
        active ? 'text-success' : 'text-muted'
      }`}
    >
      {active ? 'Hoạt động' : 'Ngừng'}
    </span>
  );
}

export function Card({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`stock-sheet ${className}`}>{children}</div>;
}

export function Spinner({ label = 'Đang tải dữ liệu…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-14 text-muted">
      <CircleNotch size={26} className="animate-spin keep-motion text-ink" aria-hidden="true" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
