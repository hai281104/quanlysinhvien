import { api } from './api';
import type { ClassGroup, Faculty, Major, PaginatedResponse } from '../types/api';

async function fetchAllPages<T>(
  fetcher: (params: { page: number; per_page: number }) => Promise<PaginatedResponse<T>>,
): Promise<T[]> {
  const first = await fetcher({ page: 1, per_page: 100 });
  const items = [...first.items];
  const totalPages = Math.ceil(first.total / first.per_page);
  for (let page = 2; page <= totalPages; page += 1) {
    const next = await fetcher({ page, per_page: 100 });
    items.push(...next.items);
  }
  return items;
}

export function fetchAllFaculties(): Promise<Faculty[]> {
  return fetchAllPages((p) => api.admin.listFaculties(p));
}

export function fetchAllMajors(): Promise<Major[]> {
  return fetchAllPages((p) => api.admin.listMajors(p));
}

export function fetchAllClasses(): Promise<ClassGroup[]> {
  return fetchAllPages((p) => api.admin.listClasses(p));
}

export function generateStrongPassword(length = 14): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%^&*';
  const all = upper + lower + digits + symbols;

  const bytes = new Uint32Array(length);
  crypto.getRandomValues(bytes);

  const chars = [
    upper[bytes[0] % upper.length],
    lower[bytes[1] % lower.length],
    digits[bytes[2] % digits.length],
    symbols[bytes[3] % symbols.length],
  ];
  for (let i = 4; i < length; i += 1) {
    chars.push(all[bytes[i] % all.length]);
  }
  // Fisher-Yates shuffle using crypto randomness
  const shuffle = new Uint32Array(chars.length);
  crypto.getRandomValues(shuffle);
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = shuffle[i] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}
