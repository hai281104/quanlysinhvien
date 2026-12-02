import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { Button } from './Primitives';

interface PaginationProps {
  page: number;
  perPage: number;
  total: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, perPage, total, onPageChange }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-end gap-2 border-t border-rule px-4 py-2.5 text-sm text-muted">
      <Button
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        aria-label="Trang trước"
      >
        <CaretLeft size={14} aria-hidden="true" />
        Trước
      </Button>
      <span className="font-code px-2 text-xs font-medium text-ink">
        Trang {page}/{totalPages}
      </span>
      <Button
        variant="outline"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        aria-label="Trang sau"
      >
        Sau
        <CaretRight size={14} aria-hidden="true" />
      </Button>
    </div>
  );
}
