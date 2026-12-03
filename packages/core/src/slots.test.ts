import { describe, expect, it } from 'vitest'
import { extractSlots } from './slots'

const NOW = new Date('2026-12-02T12:00:00')

describe('extractSlots', () => {
  it('extrai pessoas e orçamento', () => {
    expect(extractSlots('casa pra 6 pessoas até R$ 500', NOW)).toMatchObject({ guests: 6, budget: 500 })
  })

  it('extrai perfil e comodidade', () => {
    expect(extractSlots('casal com piscina', NOW)).toMatchObject({
      profile: 'casal',
      guests: 2,
      amenities: ['piscina'],
    })
  })

  it('extrai mês futuro', () => {
    expect(extractSlots('disponível em janeiro?', NOW)).toMatchObject({ month: 1, year: 2027 })
  })

  it('mantém o mês corrente no ano atual', () => {
    expect(extractSlots('em dezembro?', NOW)).toMatchObject({ month: 12, year: 2026 })
  })

  it('rejeita data inválida', () => {
    expect(extractSlots('32/13/2026', NOW).start).toBeUndefined()
  })

  it('extrai intervalo explícito', () => {
    expect(extractSlots('de 10/01/2027 a 15/01/2027', NOW)).toMatchObject({
      start: '2027-01-10',
      end: '2027-01-15',
    })
  })

  it('extrai data no formato ISO', () => {
    expect(extractSlots('2027-01-10', NOW).start).toBe('2027-01-10')
  })

  it('extrai hoje e amanhã', () => {
    expect(extractSlots('hoje', NOW).start).toBe('2026-12-02')
    expect(extractSlots('amanhã', NOW).start).toBe('2026-12-03')
  })

  it('extrai menção de imóvel', () => {
    expect(extractSlots('casa da pedra', NOW).propertyMention).toBe('pedra')
  })
})
