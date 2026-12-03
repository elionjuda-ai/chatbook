import type { PublicProperty } from './types/chat'

/** Fonte mínima para buildPublicCatalog — usado pelo config panel ou scripts de build. */
export interface PropertySource {
  id: string
  name: string
  slug: string
  location?: string
  shortDescription?: string
  description?: string
  capacity?: number
  bedrooms?: number
  bathrooms?: number
  amenities?: string[]
  images?: Array<{ url: string }>
  pricingMode?: 'daily' | 'package' | 'both'
  dailyRate?: number
  packageRate?: number
  packageDetails?: string
  cleaningFee?: number
  availableDates?: Array<{ start: string; end: string }>
  unavailableDates?: string[]
  whatsappNumber: string
  active?: boolean
}

/** Type helper para testes — torna todos os campos opcionais exceto os obrigatórios. */
export type PartialPropertySource = Partial<Omit<PropertySource, 'id' | 'name' | 'slug' | 'whatsappNumber'>> & Pick<PropertySource, 'id' | 'name' | 'slug' | 'whatsappNumber'>

/**
 * Converte imóveis de origem em dados públicos (allowlist estrita).
 * Campos internos (financeiro, histórico, gain, payment) nunca são copiados.
 */
export function buildPublicCatalog(properties: PropertySource[]): PublicProperty[] {
  return properties
    .filter((p) => p.active === true)
    .map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      location: p.location ?? '',
      shortDescription: p.shortDescription ?? '',
      description: p.description ?? '',
      capacity: p.capacity ?? 0,
      bedrooms: p.bedrooms ?? 0,
      bathrooms: p.bathrooms ?? 0,
      amenities: p.amenities ?? [],
      imageUrl: p.images?.[0]?.url,
      pricingMode: p.pricingMode ?? 'daily',
      dailyRate: p.dailyRate,
      packageRate: p.packageRate,
      packageDetails: p.packageDetails,
      cleaningFee: p.cleaningFee,
      availableDates: p.availableDates ?? [],
      unavailableDates: p.unavailableDates ?? [],
      whatsappNumber: p.whatsappNumber,
      active: true,
    }))
}

/** Valida o JSON publicado antes de entregá-lo ao motor. */
export function parsePublicCatalog(value: unknown): PublicProperty[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is PublicProperty => {
    if (!item || typeof item !== 'object') return false
    const p = item as Record<string, unknown>
    return (
      typeof p.name === 'string' &&
      typeof p.slug === 'string' &&
      typeof p.whatsappNumber === 'string' &&
      Array.isArray(p.availableDates) &&
      Array.isArray(p.unavailableDates) &&
      p.active === true
    )
  })
}
