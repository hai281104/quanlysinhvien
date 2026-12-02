import type { StudentStatus } from '../types/api';

export function formatDateVN(value?: string | null): string {
  if (!value) return 'Chưa cập nhật';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return value;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function formatDateTimeVN(value?: string | null): string {
  if (!value) return 'Chưa cập nhật';
  const match = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(value);
  if (!match) return value;
  return `${match[3]}/${match[2]}/${match[1]} ${match[4]}:${match[5]}`;
}

export function normalizeDateInput(value?: string | null): string {
  if (!value) return '';
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(value);
  return match ? match[1] : '';
}

export function displayValue(value?: string | number | null): string {
  if (value === null || value === undefined || value === '') return 'Chưa cập nhật';
  return String(value);
}

export function statusBadgeStyle(status: StudentStatus): string {
  switch (status) {
    case 'Đang học':
      return 'border-success-rule bg-success-surface text-success';
    case 'Bảo lưu':
      return 'border-warn-rule bg-warn-surface text-warn';
    case 'Đã tốt nghiệp':
      return 'border-paid bg-cotton text-paid';
    case 'Thôi học':
      return 'border-error-rule bg-error-surface text-error';
    default:
      return 'border-rule bg-paper-2 text-ink-2';
  }
}

export function activeBadgeStyle(active: 0 | 1 | boolean): string {
  return active
    ? 'border-success-rule bg-success-surface text-success'
    : 'border-rule bg-paper-2 text-muted';
}

export function getInitials(fullName?: string | null): string {
  if (!fullName) return 'SV';
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
