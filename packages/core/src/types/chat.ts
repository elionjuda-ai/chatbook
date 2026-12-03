/** Intervalo de datas disponível. */
export interface AvailabilityRange {
  start: string
  end: string
}

/** Modo de precificação do imóvel. */
export type PricingMode = 'daily' | 'package' | 'both'

/** Imóvel exposto ao visitante: nunca contém financeiro, histórico ou configuração interna. */
export interface PublicProperty {
  id: string
  name: string
  slug: string
  location: string
  shortDescription: string
  description: string
  capacity: number
  bedrooms: number
  bathrooms: number
  amenities: string[]
  imageUrl?: string
  pricingMode: PricingMode
  dailyRate?: number
  packageRate?: number
  packageDetails?: string
  cleaningFee?: number
  availableDates: AvailabilityRange[]
  unavailableDates: string[]
  whatsappNumber: string
  active: boolean
}

export type ChatIntent =
  | 'greeting'
  | 'recommend'
  | 'availability'
  | 'pricing'
  | 'capacity'
  | 'contact'
  | 'thanks'
  | 'help'
  | 'fallback'

export type ChatProfile = 'casal' | 'familia' | 'grupo'

export interface ChatSlots {
  guests?: number
  bedrooms?: number
  budget?: number
  month?: number
  year?: number
  start?: string
  end?: string
  profile?: ChatProfile
  amenities?: string[]
  propertyMention?: string
  propertySlug?: string
  lastSlugs?: string[]
}

export type ChatAction =
  | { type: 'navigate'; to: string }
  | { type: 'whatsapp'; url: string; propertySlug: string }
  | { type: 'chip'; prompt: string }

export interface ChatMessage {
  id: string
  role: 'user' | 'bot'
  text: string
  createdAt: number
  propertySlugs?: string[]
  actions?: ChatAction[]
}

export interface EngineResult {
  messages: ChatMessage[]
  slots: ChatSlots
}
