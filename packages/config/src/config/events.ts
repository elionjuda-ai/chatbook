/** Registro de evento emitido pelo ChatWidget (via onEvent). */
export interface EventRecord {
  type: 'open' | 'close' | 'send' | 'chip' | 'whatsapp' | 'navigate' | 'reset'
  text?: string
  at: number
}

export interface EventStats {
  total: number
  opens: number
  sends: number
  chips: number
  whatsappClicks: number
  navigations: number
  resets: number
  /** whatsappClicks / sends (0 quando não há envios). */
  handoffRate: number
  /** Mensagens e chips mais frequentes (top 10). */
  topTexts: Array<{ text: string; count: number }>
}

const VALID_TYPES = new Set(['open', 'close', 'send', 'chip', 'whatsapp', 'navigate', 'reset'])

/** Normaliza um array desconhecido (JSON importado), descartando registros inválidos. */
export function parseEvents(data: unknown): { events: EventRecord[]; discarded: number } {
  if (!Array.isArray(data)) return { events: [], discarded: Array.isArray(data) ? 0 : 1 }
  const events: EventRecord[] = []
  let discarded = 0
  for (const item of data) {
    if (
      item &&
      typeof item === 'object' &&
      'type' in item &&
      typeof (item as { type: unknown }).type === 'string' &&
      VALID_TYPES.has((item as { type: string }).type) &&
      'at' in item &&
      typeof (item as { at: unknown }).at === 'number'
    ) {
      const record = item as EventRecord
      events.push({
        type: record.type,
        text: typeof record.text === 'string' ? record.text : undefined,
        at: record.at,
      })
    } else {
      discarded += 1
    }
  }
  return { events, discarded }
}

/** Agrega eventos para o painel de analytics. */
export function aggregateEvents(events: EventRecord[]): EventStats {
  const stats: EventStats = {
    total: events.length,
    opens: 0,
    sends: 0,
    chips: 0,
    whatsappClicks: 0,
    navigations: 0,
    resets: 0,
    handoffRate: 0,
    topTexts: [],
  }
  const counts = new Map<string, number>()
  for (const event of events) {
    switch (event.type) {
      case 'open':
        stats.opens += 1
        break
      case 'send':
        stats.sends += 1
        break
      case 'chip':
        stats.chips += 1
        break
      case 'whatsapp':
        stats.whatsappClicks += 1
        break
      case 'navigate':
        stats.navigations += 1
        break
      case 'reset':
        stats.resets += 1
        break
    }
    if ((event.type === 'send' || event.type === 'chip') && event.text) {
      const key = event.text.trim().toLowerCase()
      if (key) counts.set(key, (counts.get(key) ?? 0) + 1)
    }
  }
  stats.handoffRate = stats.sends > 0 ? stats.whatsappClicks / stats.sends : 0
  stats.topTexts = [...counts.entries()]
    .map(([text, count]) => ({ text, count }))
    .sort((a, b) => b.count - a.count || a.text.localeCompare(b.text))
    .slice(0, 10)
  return stats
}
