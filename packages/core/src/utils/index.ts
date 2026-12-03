// Chatbook Core Utils — Funções utilitárias compartilhadas

export {
  toISODate,
  formatDate,
  formatDateRange,
  isDateAvailable,
  isRangeAvailable,
  findAlternativeProperties,
  type AvailabilitySubject,
} from './availability'

export {
  formatCurrency,
  slugify,
  uid,
  isPositiveNumber,
} from './format'

export {
  buildWhatsAppUrl,
  normalizeWhatsAppNumber,
  type WhatsAppSubject,
} from './whatsapp'