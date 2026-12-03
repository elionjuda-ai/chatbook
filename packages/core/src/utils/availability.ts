import type { PublicProperty } from '../types/chat';

/** Formata uma data local como YYYY-MM-DD (evita deslocamento de fuso do toISOString). */
export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Formata YYYY-MM-DD como DD/MM/YYYY para exibição. */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

/** Formata intervalo YYYY-MM-DD a YYYY-MM-DD como DD/MM a DD/MM/YYYY. */
export function formatDateRange(start: string, end: string): string {
  const [sy, sm, sd] = start.split('-');
  const [ey, em, ed] = end.split('-');
  if (sy === ey && sm === em) return `${sd}/${sm} a ${ed}/${em}/${ey}`;
  return `${sd}/${sm}/${sy} a ${ed}/${em}/${ey}`;
}

/** Campos mínimos necessários para consultar disponibilidade. Aceita PublicProperty. */
export type AvailabilitySubject = Pick<PublicProperty, 'availableDates' | 'unavailableDates'>

/** Verifica se um dia específico (YYYY-MM-DD) está disponível para o imóvel. */
export function isDateAvailable(property: AvailabilitySubject, iso: string): boolean {
  // Datas explicitamente indisponíveis sempre vencem.
  if (property.unavailableDates.includes(iso)) return false;
  // Precisa estar dentro de algum período disponível (comparação de strings ISO funciona).
  return property.availableDates.some((range) => iso >= range.start && iso <= range.end);
}

/** Gera todos os dias entre start e end (inclusive), como strings YYYY-MM-DD. */
export function eachDay(start: string, end: string): string[] {
  const days: string[] = [];
  const startParts = start.split('-').map(Number);
  const endParts = end.split('-').map(Number);
  const sy = startParts[0] ?? 0;
  const sm = startParts[1] ?? 0;
  const sd = startParts[2] ?? 0;
  const ey = endParts[0] ?? 0;
  const em = endParts[1] ?? 0;
  const ed = endParts[2] ?? 0;
  const cursor = new Date(sy, sm - 1, sd);
  const last = new Date(ey, em - 1, ed);
  while (cursor <= last) {
    days.push(toISODate(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

/** Verifica se todos os dias de um período (inclusive) estão disponíveis. */
export function isRangeAvailable(property: AvailabilitySubject, start: string, end: string): boolean {
  if (!start || !end || start > end) return false;
  return eachDay(start, end).every((iso) => isDateAvailable(property, iso));
}

/**
 * Retorna outros imóveis ativos disponíveis na data informada.
 * Serve para sugerir alternativas quando a data desejada já está ocupada.
 */
export function findAlternativeProperties<T extends Pick<PublicProperty, 'id' | 'active' | 'availableDates' | 'unavailableDates'>>(
  all: T[],
  currentId: string,
  iso: string,
): T[] {
  return all.filter((p) => p.active && p.id !== currentId && isDateAvailable(p, iso));
}
