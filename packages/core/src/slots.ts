import type { ChatProfile, ChatSlots } from './types/chat'
import { toISODate } from './utils/availability'
import { normalize } from './intents'

const MONTHS: Record<string, number> = {
  janeiro: 1, fevereiro: 2, marco: 3, abril: 4, maio: 5, junho: 6,
  julho: 7, agosto: 8, setembro: 9, outubro: 10, novembro: 11, dezembro: 12,
}

const AMENITIES = ['piscina', 'cachoeira', 'lareira', 'wi-fi', 'churrasco', 'pet', 'estacionamento']

function toIso(day: number, month: number, year: number): string | null {
  if (month < 1 || month > 12 || day < 1 || day > new Date(year, month, 0).getDate()) return null
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/** Extrai slots do enunciado. Datas inválidas são ignoradas, nunca inventadas. */
export function extractSlots(input: string, now: Date = new Date()): ChatSlots {
  const text = normalize(input)
  const slots: ChatSlots = {}

  const people = text.match(/\b(\d+)\s*(?:pessoas|hospedes)\b/)
  if (people) slots.guests = Number(people[1])

  let profile: ChatProfile | undefined
  if (/\bcasal\b/.test(text)) profile = 'casal'
  else if (/\bfamilia\b/.test(text)) profile = 'familia'
  else if (/\bgrupo\b/.test(text)) profile = 'grupo'
  if (profile) {
    slots.profile = profile
    if (slots.guests === undefined && profile === 'casal') slots.guests = 2
  }

  const budget = text.match(/r\$\s*(\d+(?:[.,]\d+)?)/)
  if (budget && budget[1]) slots.budget = Number(budget[1].replace(',', '.'))

  const bedrooms = text.match(/\b(\d+)\s*quartos\b/)
  if (bedrooms) slots.bedrooms = Number(bedrooms[1])

  const amenities = AMENITIES.filter((item) => text.includes(item))
  if (amenities.length > 0) slots.amenities = amenities

  const full = text.match(/\b(\d{2})\/(\d{2})\/(\d{4})\b/)
  if (full) {
    const iso = toIso(Number(full[1]), Number(full[2]), Number(full[3]))
    if (iso) slots.start = iso
  } else {
    const isoDate = text.match(/\b(\d{4})-(\d{2})-(\d{2})\b/)
    if (isoDate) {
      const iso = toIso(Number(isoDate[3]), Number(isoDate[2]), Number(isoDate[1]))
      if (iso) slots.start = iso
    }
  }

  if (/\bhoje\b/.test(text)) slots.start = toISODate(now)
  if (/\bamanha\b/.test(text)) {
    const tomorrow = new Date(now)
    tomorrow.setDate(tomorrow.getDate() + 1)
    slots.start = toISODate(tomorrow)
  }

  const monthMatch = text.match(/\b(janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\b/)
  if (monthMatch && monthMatch[1]) {
    const month = MONTHS[monthMatch[1]]
    if (month) {
      slots.month = month
      slots.year = month < now.getMonth() + 1 ? now.getFullYear() + 1 : now.getFullYear()
    }
  }

  const range = text.match(/(\d{2}\/\d{2}\/\d{4}|\d{4}-\d{2}-\d{2})\s*(?:a|ate|de)\s*(\d{2}\/\d{2}\/\d{4}|\d{4}-\d{2}-\d{2})/)
  if (range && range[1] && range[2]) {
    const parse = (value: string): string | null => {
      const slash = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
      if (slash && slash[1] && slash[2] && slash[3]) return toIso(Number(slash[1]), Number(slash[2]), Number(slash[3]))
      const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})$/)
      if (iso && iso[1] && iso[2] && iso[3]) return toIso(Number(iso[3]), Number(iso[2]), Number(iso[1]))
      return null
    }
    const start = parse(range[1])
    const end = parse(range[2])
    if (start && end) {
      slots.start = start
      slots.end = end
    }
  }

  const mention = text.match(/\b(?:imovel|casa|chacara)\s+([a-z0-9]+(?:\s+[a-z0-9]+){0,4})/)
  if (mention && mention[1]) {
    const cleaned = mention[1]
      .replace(/\b(?:de|da|do|das|dos)\b/g, '')
      .replace(/\s+/g, ' ')
      .trim()
    if (cleaned.length > 1) slots.propertyMention = cleaned
  }

  return slots
}
