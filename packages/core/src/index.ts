// Chatbook Core — Motor determinístico, tipos e hooks
// Public API entry point

// Types
export type {
  ChatIntent,
  ChatProfile,
  ChatSlots,
  ChatAction,
  ChatMessage,
  EngineResult,
  PublicProperty,
} from './types/chat'

// Intents (interpretação)
export { normalize, classifyIntent, INTENT_ORDER, DEFAULT_INTENT_RULES } from './intents'
export type { ExtraIntentRule } from './intents'

// Slots (extração)
export { extractSlots } from './slots'

// Engine (resolução)
export { answer } from './engine'
export type { EngineOptions } from './engine'

// Public Catalog (allowlist + validação)
export { buildPublicCatalog, parsePublicCatalog } from './publicCatalog'

// Utils
export { toISODate, formatDate, formatDateRange, isDateAvailable, isRangeAvailable, findAlternativeProperties } from './utils/availability'
export { formatCurrency, isPositiveNumber, slugify, uid } from './utils/format'
export { buildWhatsAppUrl, normalizeWhatsAppNumber } from './utils/whatsapp'

// Hooks
export { useChat, chatReducer, initialChatState, type ChatState, type ChatEvent, type UseChatOptions } from './hooks/useChat'
export { useCatalog } from './hooks/useCatalog'