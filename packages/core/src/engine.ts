import type { ChatMessage, ChatSlots, EngineResult, PublicProperty } from './types/chat'
import { findAlternativeProperties, isDateAvailable, isRangeAvailable, toISODate } from './utils/availability'
import { formatCurrency, formatDate, formatDateRange, isPositiveNumber, uid } from './utils/format'
import { buildWhatsAppUrl, normalizeWhatsAppNumber } from './utils/whatsapp'
import { classifyIntent, normalize } from './intents'
import type { ExtraIntentRule } from './intents'
import { extractSlots } from './slots'

const MONTH_NAMES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
]

function makeMessage(
  text: string,
  now: Date,
  extra: Partial<Pick<ChatMessage, 'propertySlugs' | 'actions'>> = {},
): ChatMessage {
  return { id: uid('msg'), role: 'bot', text, createdAt: now.getTime(), ...extra }
}

function resolveProperty(slots: ChatSlots, catalog: PublicProperty[]): PublicProperty | undefined {
  if (slots.propertySlug) {
    const found = catalog.find((p) => p.slug === slots.propertySlug)
    if (found) return found
  }
  if (slots.propertyMention) {
    const mention = normalize(slots.propertyMention)
    const matches = catalog.filter((p) => normalize(p.name).includes(mention) || normalize(p.slug).includes(mention))
    if (matches.length === 1) return matches[0]
  }
  if (slots.lastSlugs?.length === 1) {
    return catalog.find((p) => p.slug === slots.lastSlugs?.[0])
  }
  return undefined
}

function priceText(property: PublicProperty): string {
  const parts: string[] = []
  if (property.pricingMode === 'daily' || property.pricingMode === 'both') {
    if (isPositiveNumber(property.dailyRate)) parts.push(`diária ${formatCurrency(property.dailyRate)}`)
  }
  if (property.pricingMode === 'package' || property.pricingMode === 'both') {
    if (isPositiveNumber(property.packageRate)) parts.push(`pacote ${formatCurrency(property.packageRate)}`)
  }
  if (parts.length === 0) return 'valor não informado no cadastro; confirme no WhatsApp'
  return parts.join(' / ')
}

function rateForBudget(property: PublicProperty): number | undefined {
  const rates = [property.dailyRate, property.packageRate].filter(isPositiveNumber)
  return rates.length > 0 ? Math.min(...rates) : undefined
}

function suggest(slots: ChatSlots, catalog: PublicProperty[], now: Date): ChatMessage {
  let matches = catalog.slice()
  if (slots.profile === 'casal') matches = matches.filter((p) => p.capacity >= 2)
  if (slots.profile === 'familia') matches = matches.filter((p) => p.capacity >= 4)
  if (slots.profile === 'grupo') matches = matches.filter((p) => p.capacity >= 8)
  if (slots.guests) matches = matches.filter((p) => p.capacity >= slots.guests!)
  if (slots.bedrooms) matches = matches.filter((p) => p.bedrooms >= slots.bedrooms!)
  if (slots.budget) {
    matches = matches.filter((p) => {
      const rate = rateForBudget(p)
      return rate !== undefined && rate <= slots.budget!
    })
  }
  if (slots.amenities?.length) {
    matches = matches.filter((p) => {
      const list = p.amenities.map(normalize)
      return slots.amenities!.every((a) => list.includes(normalize(a)))
    })
  }
  if (slots.start && slots.start >= toISODate(now)) {
    const dayMatches = slots.end
      ? matches.filter((p) => isRangeAvailable(p, slots.start!, slots.end!))
      : matches.filter((p) => isDateAvailable(p, slots.start!))
    if (dayMatches.length > 0) matches = dayMatches
  }

  matches = matches.slice(0, 3)
  if (matches.length === 0) {
    return makeMessage(
      'Não encontrei imóvel com essas características no catálogo atual. Quer falar com a gente no WhatsApp?',
      now,
      { actions: [{ type: 'chip', prompt: 'Falar no zap' }] },
    )
  }

  const lines = matches.map((p) => `${p.name} (${p.location || 'Serra da Canastra'}) — ${priceText(p)}`)
  return makeMessage(
    `Encontrei ${matches.length} opção(ões): ${lines.join('; ')}. Confirme valores e reserva no WhatsApp.`,
    now,
    { propertySlugs: matches.map((p) => p.slug), actions: [{ type: 'chip', prompt: 'Falar no zap' }] },
  )
}

function availabilityAnswer(
  slots: ChatSlots,
  catalog: PublicProperty[],
  now: Date,
  property?: PublicProperty,
): ChatMessage {
  const today = toISODate(now)

  if (slots.start && slots.start < today) {
    return makeMessage('Essa data já passou. Consulte datas futuras no WhatsApp.', now)
  }

  if (slots.month && slots.year && !slots.start) {
    const month = slots.month
    const start = `${slots.year}-${String(month).padStart(2, '0')}-01`
    const end = `${slots.year}-${String(month).padStart(2, '0')}-${String(new Date(slots.year, month, 0).getDate()).padStart(2, '0')}`
    const overlapping = catalog.filter((p) =>
      p.active === true && p.availableDates.some((range) => range.start <= end && range.end >= start),
    )
    if (overlapping.length === 0) {
      return makeMessage(
        `Não encontrei períodos cadastrados para ${MONTH_NAMES[month - 1]}/${slots.year}. Confirme as datas exatas no WhatsApp.`,
        now,
      )
    }
    const periods = overlapping.flatMap((p) =>
      p.availableDates
        .filter((range) => range.start <= end && range.end >= start)
        .map((range) => `${p.name}: ${formatDateRange(range.start, range.end)}`),
    )
    return makeMessage(
      `Para ${MONTH_NAMES[month - 1]}/${slots.year}, há períodos cadastrados: ${periods.join('; ')}. Confirme as datas exatas no WhatsApp.`,
      now,
      { propertySlugs: overlapping.map((p) => p.slug) },
    )
  }

  if (!slots.start) {
    return makeMessage('Posso ajudar com datas. Quer falar no WhatsApp para combinar o período?', now, {
      actions: [{ type: 'chip', prompt: 'Falar no zap' }],
    })
  }

  const scope = property ? [property] : catalog
  const available = slots.end
    ? scope.filter((p) => isRangeAvailable(p, slots.start!, slots.end!))
    : scope.filter((p) => isDateAvailable(p, slots.start!))

  if (available.length === scope.length && scope.length > 0) {
    const label = slots.end
      ? `${formatDate(slots.start)} a ${formatDate(slots.end)}`
      : formatDate(slots.start)
    return makeMessage(
      `Segundo o cadastro, ${label} está disponível em ${scope.map((p) => p.name).join(', ')}. Confirme valores e reserva no WhatsApp.`,
      now,
      { propertySlugs: scope.map((p) => p.slug) },
    )
  }

  const alternatives = property
    ? findAlternativeProperties(catalog, property.id, slots.start)
    : available
  const suffix = alternatives.length > 0
    ? ` Para ${formatDate(slots.start)} encontrei: ${alternatives.map((p) => p.name).join(', ')}.`
    : ''
  return makeMessage(
    `Não encontrei essa data em todos os imóveis.${suffix} Confirme no WhatsApp.`,
    now,
    { propertySlugs: alternatives.map((p) => p.slug) },
  )
}

function priceAnswer(catalog: PublicProperty[], now: Date, property?: PublicProperty): ChatMessage {
  if (property) {
    return makeMessage(`${property.name}: ${priceText(property)}. Confirme no WhatsApp.`, now, {
      propertySlugs: [property.slug],
      actions: [{ type: 'chip', prompt: 'Falar no zap' }],
    })
  }
  const lines = catalog.map((p) => `${p.name}: ${priceText(p)}`)
  return makeMessage(`Valores do catálogo: ${lines.join('; ')}. Confirme no WhatsApp.`, now, {
    propertySlugs: catalog.map((p) => p.slug),
  })
}

function whatsappAnswer(
  slots: ChatSlots,
  catalog: PublicProperty[],
  now: Date,
  options: EngineOptions,
): ChatMessage {
  const property = resolveProperty(slots, catalog)
  if (property) {
    const url = buildWhatsAppUrl(property, 'info')
    return makeMessage('Claro. Abra o WhatsApp para falar sobre este imóvel.', now, {
      actions: [{ type: 'whatsapp', url, propertySlug: property.slug }],
    })
  }
  const url = `https://wa.me/${normalizeWhatsAppNumber(options.defaultWhatsapp)}`
  const quem = options.brand ? `com a ${options.brand}` : 'com a gente'
  return makeMessage(`Claro. Abra o WhatsApp para falar ${quem}.`, now, {
    actions: [{ type: 'whatsapp', url, propertySlug: '' }],
  })
}

/** Opções do motor: branding, WhatsApp padrão e sinônimos extras de intenção. */
export interface EngineOptions {
  /** Nome da marca citado em algumas respostas (ex.: 'Casa28'). Opcional. */
  brand?: string
  /** Número usado quando nenhuma imóvel/número está disponível. Default: número embutido do core. */
  defaultWhatsapp?: string
  /** Sinônimos extras por intenção. Regras padrão vencem primeiro. */
  extraIntentRules?: readonly ExtraIntentRule[]
}

/**
 * Motor puro: interpreta o enunciado e produz mensagens e slots atualizados.
 * Nenhum valor de preço ou data é inventado — tudo vem do catálogo recebido.
 */
export function answer(
  input: string,
  slots: ChatSlots,
  catalog: PublicProperty[],
  now: Date = new Date(),
  options: EngineOptions = {},
): EngineResult {
  const extracted = extractSlots(input, now)
  const nextSlots: ChatSlots = { ...slots }
  for (const [key, value] of Object.entries(extracted)) {
    if (value !== undefined) Object.assign(nextSlots, { [key]: value })
  }
  if (nextSlots.lastSlugs?.length === 1 && extracted.propertyMention) {
    const current = resolveProperty(nextSlots, catalog)
    if (current) nextSlots.propertySlug = current.slug
  }

  if (catalog.length === 0) {
    return {
      messages: [makeMessage(
        'O catálogo ainda não foi publicado neste site. Fale com a gente no WhatsApp para saber sobre os imóveis.',
        now,
        { actions: [{ type: 'whatsapp', url: `https://wa.me/${normalizeWhatsAppNumber(options.defaultWhatsapp)}`, propertySlug: '' }] },
      )],
      slots: nextSlots,
    }
  }

  let intent = classifyIntent(input, options.extraIntentRules)
  if (intent === 'fallback' && (nextSlots.start || nextSlots.month)) {
    intent = 'availability'
  }
  if (intent === 'fallback' && (nextSlots.budget || nextSlots.guests || nextSlots.amenities || nextSlots.profile)) {
    intent = 'recommend'
  }

  const property = resolveProperty(nextSlots, catalog)
  let message: ChatMessage

  switch (intent) {
    case 'contact':
      message = whatsappAnswer(nextSlots, catalog, now, options)
      break
    case 'availability':
      message = availabilityAnswer(nextSlots, catalog, now, property)
      break
    case 'pricing':
      message = priceAnswer(catalog, now, property)
      break
    case 'recommend':
    case 'capacity':
      message = suggest(nextSlots, catalog, now)
      break
    case 'greeting': {
      const saudacao = options.brand
        ? `Olá! Sou o assistente automático da ${options.brand}. Posso ajudar com preços, datas ou indicar um imóvel.`
        : 'Olá! Sou o assistente automático. Posso ajudar com preços, datas ou indicar um imóvel.'
      message = makeMessage(saudacao, now, {
        actions: [{ type: 'chip', prompt: 'Ver imóveis' }, { type: 'chip', prompt: 'Preços' }],
      })
      break
    }
    case 'thanks':
      message = makeMessage('Por nada! Se precisar, estou por aqui.', now)
      break
    case 'help':
      message = makeMessage(
        'Posso ajudar com preços, datas, capacidade ou indicar um imóvel. Para reservar, fale com a gente no WhatsApp.',
        now,
        { actions: [{ type: 'chip', prompt: 'Falar no zap' }] },
      )
      break
    default:
      message = makeMessage(
        'Não entendi direito. Posso ajudar com preços, datas, capacidade ou indicar um imóvel. Para reservar, fale com a gente no WhatsApp.',
        now,
        { actions: [{ type: 'chip', prompt: 'Falar no zap' }] },
      )
  }

  if (message.propertySlugs?.length) {
    nextSlots.lastSlugs = message.propertySlugs
  }

  return { messages: [message], slots: nextSlots }
}
