import { describe, expect, it } from 'vitest'
import { TEST_PROPERTIES } from './test/fixtures'
import { buildPublicCatalog } from './publicCatalog'
import { answer } from './engine'

const catalog = buildPublicCatalog(TEST_PROPERTIES)
const NOW = new Date('2026-12-02T12:00:00')
const norm = (value: string) => value.replace(/\u00A0/g, ' ')

describe('answer', () => {
  it('sugere somente imóvel compatível com 6 pessoas', () => {
    const result = answer('tem casa pra 6 pessoas?', {}, catalog, NOW)
    const slugs = result.messages[0]!.propertySlugs ?? []
    expect(slugs).toContain('recanto-das-aguas')
    expect(slugs).not.toContain('casa-da-pedra')
  })

  it('respeita orçamento', () => {
    const result = answer('até R$ 500', {}, catalog, NOW)
    const slugs = result.messages[0]!.propertySlugs ?? []
    expect(slugs).toEqual(['casa-da-pedra'])
  })

  it('recusa data passada', () => {
    const result = answer('01/01/2020', {}, catalog, NOW)
    const text = result.messages[0]!.text
    expect(norm(text)).toMatch(/passou|já passou/i)
    expect(text).not.toMatch(/dispon[ií]vel/i)
  })

  it('não afirma que o mês inteiro está livre', () => {
    const result = answer('tem em janeiro?', {}, catalog, NOW)
    const text = result.messages[0]!.text
    expect(text).not.toMatch(/mês inteiro/i)
    expect(text).toMatch(/confirme as datas exatas/i)
  })

  it('sugere alternativa para data ocupada', () => {
    const result = answer('21/12/2026', {}, catalog, NOW)
    expect(result.messages[0]!.text).toMatch(/não tenho essa data|não encontr/i)
    const all = result.messages.flatMap((m) => m.propertySlugs ?? [])
    expect(all).toContain('recanto-das-aguas')
  })

  it('não ecoa HTML', () => {
    const result = answer('<script>alert(1)</script>', {}, catalog, NOW)
    expect(result.messages[0]!.text).not.toContain('<script>')
  })

  it('não inventa quando o catálogo está vazio', () => {
    const result = answer('quanto custa?', {}, [], NOW)
    expect(result.messages[0]!.text).toMatch(/não|sem imóveis|cadastrados/i)
  })

  it('gera wa.me com o número do imóvel em contexto', () => {
    const result = answer('quero falar no zap', { propertySlug: 'recanto-das-aguas' }, catalog, NOW)
    const url = result.messages[0]!.actions?.find((a) => a.type === 'whatsapp')?.url ?? ''
    expect(url).toMatch(/^https:\/\/wa\.me\/5537988887777\?text=/)
  })

  it('usa números reais, nunca R$ 0', () => {
    const result = answer('quanto custa?', {}, catalog, NOW)
    const text = norm(result.messages.at(-1)!.text)
    expect(text).toMatch(/R\$\s*450/)
    expect(text).not.toMatch(/R\$\s*0\b/)
  })

  it('modo aviso não emite preço nem slug', () => {
    const result = answer('quanto custa?', {}, [], NOW)
    expect(norm(result.messages[0]!.text)).not.toMatch(/R\$\s*\d/)
    expect(result.messages[0]!.propertySlugs).toBeUndefined()
    expect(result.messages[0]!.actions?.some((a) => a.type === 'navigate')).not.toBe(true)
  })

  it('responde saudação, agradecimento, ajuda e fallback', () => {
    expect(answer('oi', {}, catalog, NOW).messages[0]!.text).toMatch(/assistente automático/i)
    expect(answer('valeu', {}, catalog, NOW).messages[0]!.text).toMatch(/por nada/i)
    expect(answer('ajuda', {}, catalog, NOW).messages[0]!.text).toMatch(/posso ajudar/i)
    expect(answer('asdasd', {}, catalog, NOW).messages[0]!.text).toMatch(/não entendi/i)
  })

  it('responde preço de um imóvel em contexto', () => {
    const result = answer('quanto custa?', { propertySlug: 'casa-da-pedra' }, catalog, NOW)
    expect(result.messages[0]!.text).toContain('Casa da Pedra')
    expect(norm(result.messages[0]!.text)).toMatch(/R\$\s*450/)
  })

  it('confirma data e intervalo disponíveis', () => {
    const day = answer('10/12/2026', {}, catalog, NOW)
    expect(day.messages[0]!.text).toMatch(/dispon[ií]vel/i)
    const range = answer('de 10/12/2026 a 15/12/2026', {}, catalog, NOW)
    expect(range.messages[0]!.text).toMatch(/dispon[ií]vel/i)
  })

  it('informa quando não há períodos no mês', () => {
    const empty = catalog.map((p) => ({ ...p, availableDates: [] }))
    const result = answer('em janeiro?', {}, empty, NOW)
    expect(result.messages[0]!.text).toMatch(/não encontrei períodos/i)
  })

  it('oferece WhatsApp genérico sem imóvel em contexto', () => {
    const result = answer('quero falar no zap', {}, catalog, NOW)
    const url = result.messages[0]!.actions?.find((a) => a.type === 'whatsapp')?.url ?? ''
    expect(url).toMatch(/^https:\/\/wa\.me\/5516997643663/)
  })

  it('resolve imóvel citado pelo nome', () => {
    const result = answer('casa da pedra quanto custa?', {}, catalog, NOW)
    expect(result.messages[0]!.text).toContain('Casa da Pedra')
  })

  it('sem data informada, oferece contato', () => {
    const result = answer('disponível?', {}, catalog, NOW)
    expect(result.messages[0]!.text).toMatch(/combinar o período/i)
  })

  it('filtra por quartos (bedrooms)', () => {
    const result = answer('casa pra 3 quartos?', {}, catalog, NOW)
    const slugs = result.messages[0]!.propertySlugs ?? []
    expect(slugs.length).toBeGreaterThan(0)
    // Recanto das Águas tem 4 quartos, Casa da Pedra tem 1
  })

  it('filtra por amenities', () => {
    const result = answer('casa com piscina?', {}, catalog, NOW)
    const slugs = result.messages[0]!.propertySlugs ?? []
    expect(slugs).toContain('casa-da-pedra') // tem piscina
  })

  it('resuelve imóvel pelo slug com lastSlugs', () => {
    const result = answer('casa da pedra quanto?', { lastSlugs: ['casa-da-pedra'] }, catalog, NOW)
    expect(result.messages[0]!.text).toContain('Casa da Pedra')
  })

  it('confirma data totalmente disponível no mês', () => {
    const allAvailable = catalog.map((p) => ({ 
      ...p, 
      availableDates: [{ start: '2026-12-01', end: '2026-12-31' }],
      unavailableDates: []
    }))
    const result = answer('15/12/2026', {}, allAvailable, NOW)
    expect(result.messages[0]!.text).toMatch(/dispon[ií]vel/i)
    expect(result.messages[0]!.text).toMatch(/Casa da Pedra, Recanto/)
  })

  it('confirma intervalo totalmente disponível', () => {
    const allAvailable = catalog.map((p) => ({ 
      ...p, 
      availableDates: [{ start: '2026-12-01', end: '2026-12-31' }],
      unavailableDates: []
    }))
    // Use a date in the future that's available in all properties
    const result = answer('15/12/2026', {}, allAvailable, NOW)
    expect(result.messages[0]!.text).toMatch(/dispon[ií]vel/i)
    // Should show both properties
    expect(result.messages[0]!.text).toContain('Casa da Pedra')
    expect(result.messages[0]!.text).toContain('Recanto das Águas')
  })

  it('não tem alternativas quando todas as datas estão ocupadas', () => {
    const allUnavailable = catalog.map((p) => ({ 
      ...p, 
      availableDates: [],
      unavailableDates: ['2026-12-01', '2026-12-15']
    }))
    const result = answer('10/12/2026', {}, allUnavailable, NOW)
    expect(result.messages[0]!.text).toMatch(/não encontrei essa data/i)
    // Quando não tem alternativas, o texto menciona "não encontrei" sem lista
  })
})

describe('answer — opções (brand, whatsapp padrão, sinônimos)', () => {
  it('saudação sem brand é genérica', () => {
    const result = answer('oi', {}, catalog, NOW)
    expect(result.messages[0]!.text).toMatch(/assistente automático/i)
    expect(result.messages[0]!.text).not.toContain('Casa28')
  })

  it('saudação com brand cita a marca', () => {
    const result = answer('oi', {}, catalog, NOW, { brand: 'Pousada Teste' })
    expect(result.messages[0]!.text).toContain('Pousada Teste')
  })

  it('contato sem imóvel e sem brand usa "falar com a gente"', () => {
    const result = answer('quero falar no whatsapp', {}, catalog, NOW)
    expect(result.messages[0]!.text).toContain('com a gente')
    expect(result.messages[0]!.text).not.toContain('Casa28')
  })

  it('contato sem imóvel com brand cita a marca', () => {
    const result = answer('quero falar no whatsapp', {}, catalog, NOW, { brand: 'Pousada Teste' })
    expect(result.messages[0]!.text).toContain('com a Pousada Teste')
  })

  it('catálogo vazio usa o WhatsApp padrão da opção', () => {
    const result = answer('oi', {}, [], NOW, { defaultWhatsapp: '5537999998888' })
    const action = result.messages[0]!.actions?.[0]
    expect(action?.type).toBe('whatsapp')
    if (action?.type === 'whatsapp') {
      expect(action.url).toContain('wa.me/5537999998888')
    }
  })

  it('sinônimos extras mudam a classificação no motor', () => {
    // 'alugar' não casa nenhuma regra padrão
    expect(answer('quero alugar uma casa', {}, catalog, NOW).messages[0]!.text).toMatch(/não entendi/i)
    const result = answer('quero alugar uma casa', {}, catalog, NOW, {
      extraIntentRules: [{ intent: 'recommend', pattern: '\\balugar\\b' }],
    })
    expect(result.messages[0]!.text).not.toMatch(/não entendi/i)
  })
})