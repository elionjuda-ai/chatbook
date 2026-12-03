import { describe, expect, it } from 'vitest'
import { TEST_PROPERTIES } from './test/fixtures'
import { isDateAvailable } from './utils/availability'
import { buildWhatsAppUrl } from './utils/whatsapp'
import { buildPublicCatalog } from './publicCatalog'

const catalog = buildPublicCatalog(TEST_PROPERTIES)
const publicProperty = catalog[0]!

describe('compatibilidade com tipos públicos', () => {
  it('aceita PublicProperty nas libs existentes', () => {
    expect(typeof isDateAvailable(publicProperty, '2026-12-10')).toBe('boolean')
    expect(buildWhatsAppUrl(publicProperty, 'info')).toMatch(/^https:\/\/wa\.me\/\d+\?text=/)
  })

  it('mantém o comportamento original com PropertySource', () => {
    expect(isDateAvailable(TEST_PROPERTIES[0]!, '2026-12-10')).toBe(true)
    expect(buildWhatsAppUrl(TEST_PROPERTIES[0]!, 'info')).toContain('Casa%20da%20Pedra')
  })
})