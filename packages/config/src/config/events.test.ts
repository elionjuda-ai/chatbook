import { describe, expect, it } from 'vitest'
import { aggregateEvents, parseEvents } from './events'
import type { EventRecord } from './events'

const EVENTS: EventRecord[] = [
  { type: 'open', at: 1 },
  { type: 'chip', text: 'Ver imóveis', at: 2 },
  { type: 'send', text: 'Quanto custa?', at: 3 },
  { type: 'send', text: 'quanto custa?', at: 4 },
  { type: 'whatsapp', at: 5 },
  { type: 'navigate', at: 6 },
  { type: 'close', at: 7 },
  { type: 'open', at: 8 },
  { type: 'reset', at: 9 },
]

describe('aggregateEvents', () => {
  it('conta cada tipo corretamente', () => {
    const stats = aggregateEvents(EVENTS)
    expect(stats.total).toBe(9)
    expect(stats.opens).toBe(2)
    expect(stats.sends).toBe(2)
    expect(stats.chips).toBe(1)
    expect(stats.whatsappClicks).toBe(1)
    expect(stats.navigations).toBe(1)
    expect(stats.resets).toBe(1)
  })

  it('calcula taxa de handoff = whatsapp / sends', () => {
    const stats = aggregateEvents(EVENTS)
    expect(stats.handoffRate).toBeCloseTo(0.5)
  })

  it('handoffRate 0 quando não há envios', () => {
    const stats = aggregateEvents([{ type: 'open', at: 1 }])
    expect(stats.handoffRate).toBe(0)
  })

  it('agrupa topTexts sem diferenciar caixa e ordena por frequência', () => {
    const stats = aggregateEvents(EVENTS)
    expect(stats.topTexts[0]).toEqual({ text: 'quanto custa?', count: 2 })
    expect(stats.topTexts[1]).toEqual({ text: 'ver imóveis', count: 1 })
  })

  it('lista vazia gera stats zerados', () => {
    const stats = aggregateEvents([])
    expect(stats.total).toBe(0)
    expect(stats.topTexts).toEqual([])
  })
})

describe('parseEvents', () => {
  it('aceita array válido e preserva campos', () => {
    const { events, discarded } = parseEvents([{ type: 'open', at: 1, extra: 'x' }])
    expect(events).toEqual([{ type: 'open', text: undefined, at: 1 }])
    expect(discarded).toBe(0)
  })

  it('descarta registros inválidos e conta', () => {
    const { events, discarded } = parseEvents([
      { type: 'open', at: 1 },
      { type: 'tipo-desconhecido', at: 2 },
      { type: 'send', at: 'ontem' },
      null,
      'string',
    ])
    expect(events).toHaveLength(1)
    expect(discarded).toBe(4)
  })

  it('não-array é tratado como 1 descarte, 0 eventos', () => {
    const { events, discarded } = parseEvents({ tipo: 'não é array' })
    expect(events).toHaveLength(0)
    expect(discarded).toBe(1)
  })
})
