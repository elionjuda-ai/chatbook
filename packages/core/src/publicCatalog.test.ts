import { describe, expect, it } from 'vitest'
import { TEST_PROPERTIES } from './test/fixtures'
import { buildPublicCatalog, parsePublicCatalog } from './publicCatalog'

describe('buildPublicCatalog', () => {
  it('expõe somente campos públicos', () => {
    const catalog = buildPublicCatalog(TEST_PROPERTIES)
    const json = JSON.stringify(catalog)
    for (const key of ['financialRecords', 'history', 'gain', 'payment', 'commissionPercent']) {
      expect(json).not.toContain(key)
    }
  })

  it('descarta imóveis inativos', () => {
    const inactive = { id: 'x', name: 'Test', slug: 'test', whatsappNumber: '5511999999999', active: false }
    expect(buildPublicCatalog([...TEST_PROPERTIES, inactive])).toHaveLength(TEST_PROPERTIES.length)
  })

  it('mantém os campos necessários ao motor', () => {
    const [property] = buildPublicCatalog(TEST_PROPERTIES)
    expect(property).toMatchObject({
      name: expect.any(String),
      slug: expect.any(String),
      whatsappNumber: expect.any(String),
      availableDates: expect.any(Array),
      unavailableDates: expect.any(Array),
    })
  })

  it('preenche campos opcionais ausentes com valores seguros', () => {
    const sparse = {
      id: 'sparse',
      name: 'Sparse Test',
      slug: 'sparse-test',
      whatsappNumber: '5511999999999',
      active: true as const,
    }
    const [property] = buildPublicCatalog([sparse])
    expect(property).toMatchObject({
      capacity: 0,
      bedrooms: 0,
      bathrooms: 0,
      amenities: [],
      imageUrl: undefined,
      availableDates: [],
      unavailableDates: [],
    })
  })
})

describe('parsePublicCatalog', () => {
  it('rejeita valores que não são um catálogo', () => {
    expect(parsePublicCatalog(null)).toEqual([])
    expect(parsePublicCatalog({})).toEqual([])
  })

  it('aceita itens com a forma minima esperada', () => {
    const [property] = buildPublicCatalog(TEST_PROPERTIES)
    expect(parsePublicCatalog([property, { name: 'invalido' }])).toEqual([property])
  })
})
