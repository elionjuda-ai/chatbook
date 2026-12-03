import { formatCurrency, formatDateRange } from './format';
import type { PublicProperty } from '../types/chat';

const DEFAULT_WHATSAPP = '5516997643663';

export function normalizeWhatsAppNumber(number?: string): string {
  const digits = (number || DEFAULT_WHATSAPP).replace(/\D/g, '');
  if (digits.startsWith('55')) return digits;
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  return digits;
}

/** Campos mínimos usados na mensagem. Usa PublicProperty. */
export type WhatsAppSubject = Pick<
  PublicProperty,
  'name' | 'location' | 'dailyRate' | 'packageRate' | 'availableDates' | 'whatsappNumber'
>

export function buildWhatsAppUrl(property: WhatsAppSubject, intent: 'info' | 'package' | 'dates' = 'info'): string {
  const number = normalizeWhatsAppNumber(property.whatsappNumber);
  const parts: string[] = [];
  parts.push(`Olá! Tenho interesse no imóvel *${escapeMarkdown(property.name)}*.`);
  if (property.location) parts.push(`Local: ${escapeMarkdown(property.location)}.`);

  if (intent === 'package') {
    parts.push('Gostaria de combinar valores para fechar um pacote.');
    if (property.packageRate) parts.push(`Vi o valor de referência: ${formatCurrency(property.packageRate)}.`);
  } else if (intent === 'dates') {
    parts.push('Gostaria de saber sobre disponibilidade e valores para as minhas datas.');
  } else {
    if (property.dailyRate) parts.push(`Vi a diária a partir de ${formatCurrency(property.dailyRate)}.`);
    parts.push('Pode me passar mais informações?');
  }

  if (property.availableDates.length > 0) {
    const ranges = property.availableDates.slice(0, 2).map((r) => formatDateRange(r.start, r.end)).join('; ');
    parts.push(`Períodos disponíveis informados: ${ranges}.`);
  }

  const text = encodeURIComponent(parts.join(' '));
  return `https://wa.me/${number}?text=${text}`;
}

/** Escape simples para markdown do WhatsApp (*, _, ~, `) */
function escapeMarkdown(text: string): string {
  return text.replace(/[*_~`]/g, '\\$&');
}