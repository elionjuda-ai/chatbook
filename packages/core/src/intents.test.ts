import { describe, expect, it } from 'vitest'
import { classifyIntent, DEFAULT_INTENT_RULES, INTENT_ORDER, normalize } from './intents'

describe('normalize', () => {
  it('remove acentos, minúsculas e colapsa espaços', () => {
    expect(normalize('  Disponível   EM   Dezembro ')).toBe('disponivel em dezembro')
    expect(normalize('CAFÉ DA MANHÃ')).toBe('cafe da manha')
    expect(normalize('imóvel')).toBe('imovel')
  })

  it('string vazia vira vazia', () => {
    expect(normalize('')).toBe('')
    expect(normalize('   ')).toBe('')
  })
})

describe('INTENT_ORDER', () => {
  it('declara as 9 intenções na ordem de prioridade', () => {
    expect(INTENT_ORDER).toEqual([
      'contact',
      'availability',
      'pricing',
      'recommend',
      'capacity',
      'greeting',
      'thanks',
      'help',
      'fallback',
    ])
  })
})

describe('classifyIntent — regras padrão', () => {
  it('classifica as 8 intenções básicas', () => {
    expect(classifyIntent('quero falar no zap')).toBe('contact')
    expect(classifyIntent('tem disponibilidade em dezembro?')).toBe('availability')
    expect(classifyIntent('quanto custa a diária')).toBe('pricing')
    expect(classifyIntent('me sugira um imóvel')).toBe('recommend')
    expect(classifyIntent('cabe 8 pessoas?')).toBe('capacity')
    expect(classifyIntent('oi')).toBe('greeting')
    expect(classifyIntent('obrigado')).toBe('thanks')
    expect(classifyIntent('valeu demais')).toBe('thanks')
    expect(classifyIntent('preciso de ajuda')).toBe('help')
    expect(classifyIntent('abcdefg xyz')).toBe('fallback')
    expect(classifyIntent('')).toBe('fallback')
    expect(classifyIntent('   ')).toBe('fallback')
  })

  it('normaliza antes de classificar (acento não atrapalha)', () => {
    expect(classifyIntent('OBRIGADO')).toBe('thanks')
    expect(classifyIntent('Óla, bom dia')).toBe('greeting')
    expect(classifyIntent('tem vaga?')).toBe('availability')
  })

  it('exporta DEFAULT_INTENT_RULES com padrão válido para cada intenção (exceto fallback)', () => {
    expect(DEFAULT_INTENT_RULES.length).toBe(8)
    for (const rule of DEFAULT_INTENT_RULES) {
      expect(INTENT_ORDER).toContain(rule.intent)
      expect(() => new RegExp(rule.pattern)).not.toThrow()
    }
  })
})

describe('classifyIntent — regras extras (sinônimos customizados)', () => {
  it('aplica regra extra quando nenhuma padrão casa', () => {
    const rules = [{ intent: 'pricing' as const, pattern: '\\b(aluguel|alugar)\\b' }]
    expect(classifyIntent('quero alugar uma casa', rules)).toBe('pricing')
    expect(classifyIntent('quero alugar uma casa')).toBe('fallback')
  })

  it('regras padrão vencem sobre as extras', () => {
    // 'valor' casa a padrão de pricing; extra tentaria mandar para contact
    const rules = [{ intent: 'contact' as const, pattern: 'valor' }]
    expect(classifyIntent('qual o valor?', rules)).toBe('pricing')
  })

  it('ignora regex inválida sem lançar erro', () => {
    const rules = [
      { intent: 'help' as const, pattern: '[' }, // regex inválida
      { intent: 'help' as const, pattern: 'socorro' }, // válida
    ]
    expect(classifyIntent('socorro!!', rules)).toBe('help')
    expect(classifyIntent('texto qualquer', rules)).toBe('fallback')
  })

  it('regra extra casa mesmo com acento (texto é normalizado)', () => {
    // 'operação' normaliza para 'operacao'
    const rules = [{ intent: 'help' as const, pattern: 'operacao' }]
    expect(classifyIntent('a operação funciona?', rules)).toBe('help')
  })
})
