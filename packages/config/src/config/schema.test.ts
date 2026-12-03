import { describe, expect, it } from 'vitest'
import { ChatbookConfigSchema, DEFAULT_CONFIG, parseChatbookConfig } from './schema'

describe('ChatbookConfigSchema', () => {
  it('config padrão é válida e completa', () => {
    expect(DEFAULT_CONFIG.version).toBe(1)
    expect(DEFAULT_CONFIG.branding.name).toBe('Assistente')
    expect(DEFAULT_CONFIG.handoff.defaultWhatsapp).toBe('5516997643663')
    expect(DEFAULT_CONFIG.intents.extraRules).toEqual([])
    expect(DEFAULT_CONFIG.handoff.businessHours.enabled).toBe(false)
  })

  it('aceita config mínima com defaults', () => {
    const result = parseChatbookConfig({
      version: 1,
      handoff: { defaultWhatsapp: '5537999998888' },
    })
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.config.branding.primary).toBe('#28312b')
      expect(result.config.handoff.businessHours.days).toEqual([1, 2, 3, 4, 5])
    }
  })

  it('rejeita WhatsApp sem DDI completo', () => {
    const result = parseChatbookConfig({
      version: 1,
      handoff: { defaultWhatsapp: '9998888' },
    })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.errors.join(' ')).toMatch(/10 a 15 dígitos/)
  })

  it('rejeita cor fora do formato #RRGGBB', () => {
    const result = parseChatbookConfig({
      version: 1,
      handoff: { defaultWhatsapp: '5516997643663' },
      branding: { primary: 'verde' },
    })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.errors.join(' ')).toMatch(/#RRGGBB/)
  })

  it('rejeita regex inválida em regra extra', () => {
    const result = parseChatbookConfig({
      version: 1,
      handoff: { defaultWhatsapp: '5516997643663' },
      intents: { extraRules: [{ intent: 'help', pattern: '[inválida' }] },
    })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.errors.join(' ')).toMatch(/regex inválida/)
  })

  it('aceita regra extra válida e rejeita intent fallback', () => {
    const valid = parseChatbookConfig({
      version: 1,
      handoff: { defaultWhatsapp: '5516997643663' },
      intents: { extraRules: [{ intent: 'pricing', pattern: '\\balugar\\b' }] },
    })
    expect(valid.ok).toBe(true)

    const fallback = parseChatbookConfig({
      version: 1,
      handoff: { defaultWhatsapp: '5516997643663' },
      intents: { extraRules: [{ intent: 'fallback', pattern: 'x' }] },
    })
    expect(fallback.ok).toBe(false)
  })

  it('rejeita horário fora de HH:MM', () => {
    const result = parseChatbookConfig({
      version: 1,
      handoff: {
        defaultWhatsapp: '5516997643663',
        businessHours: { enabled: true, start: '8h', end: '17:00' },
      },
    })
    expect(result.ok).toBe(false)
  })

  it('erros de parse incluem caminho do campo', () => {
    const result = parseChatbookConfig({ version: 2 })
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors.some((e) => e.includes('version'))).toBe(true)
    }
  })
})
