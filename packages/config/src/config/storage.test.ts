import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import {
  CONFIG_STORAGE_KEY,
  clearStoredCatalog,
  readConfig,
  readStoredCatalog,
  useConfig,
  writeConfig,
  writeStoredCatalog,
} from './storage'
import { DEFAULT_CONFIG } from './schema'

beforeEach(() => {
  localStorage.clear()
})

describe('readConfig / writeConfig', () => {
  it('sem config salva retorna o padrão sem erro', () => {
    const { config, error } = readConfig()
    expect(config).toEqual(DEFAULT_CONFIG)
    expect(error).toBeUndefined()
  })

  it('salva e lê de volta', () => {
    const custom = { ...DEFAULT_CONFIG, branding: { ...DEFAULT_CONFIG.branding, name: 'Pousada' } }
    writeConfig(custom)
    expect(localStorage.getItem(CONFIG_STORAGE_KEY)).toBeTruthy()
    const { config, error } = readConfig()
    expect(error).toBeUndefined()
    expect(config.branding.name).toBe('Pousada')
  })

  it('config corrompida no localStorage volta ao padrão com erro', () => {
    localStorage.setItem(CONFIG_STORAGE_KEY, '{não é json')
    const { config, error } = readConfig()
    expect(config).toEqual(DEFAULT_CONFIG)
    expect(error).toBeTruthy()
  })

  it('writeConfig lança erro em config inválida (não salva)', () => {
    const invalid = { ...DEFAULT_CONFIG, handoff: { ...DEFAULT_CONFIG.handoff, defaultWhatsapp: '123' } }
    expect(() => writeConfig(invalid as typeof DEFAULT_CONFIG)).toThrow()
    expect(localStorage.getItem(CONFIG_STORAGE_KEY)).toBeNull()
  })
})

describe('readStoredCatalog / writeStoredCatalog', () => {
  it('null quando nada salvo', () => {
    expect(readStoredCatalog()).toBeNull()
  })

  it('salva e lê array', () => {
    writeStoredCatalog([{ id: 'a' }])
    expect(readStoredCatalog()).toEqual({ ok: true, catalog: [{ id: 'a' }] })
  })

  it('erro quando não é array', () => {
    localStorage.setItem('chatbook.catalog.v1', '{"x":1}')
    const result = readStoredCatalog()
    expect(result?.ok).toBe(false)
  })

  it('clearStoredCatalog remove', () => {
    writeStoredCatalog([])
    clearStoredCatalog()
    expect(readStoredCatalog()).toBeNull()
  })
})

describe('useConfig', () => {
  afterEach(() => {
    localStorage.clear()
  })

  it('save persiste e retorna null em caso de sucesso', () => {
    const { result } = renderHook(() => useConfig())
    let error: string | null = 'inicial'
    act(() => {
      error = result.current.save({
        ...result.current.config,
        branding: { ...result.current.config.branding, name: 'Teste' },
      })
    })
    expect(error).toBeNull()
    expect(result.current.config.branding.name).toBe('Teste')
  })

  it('save com config inválida retorna mensagem de erro e mantém estado', () => {
    const { result } = renderHook(() => useConfig())
    let error: string | null = null
    act(() => {
      error = result.current.save({
        ...result.current.config,
        handoff: { ...result.current.config.handoff, defaultWhatsapp: '' },
      })
    })
    expect(error).toBeTruthy()
    expect(result.current.config.handoff.defaultWhatsapp).toBe('5516997643663')
  })

  it('reset volta ao padrão e limpa storage', () => {
    writeConfig({ ...DEFAULT_CONFIG, branding: { ...DEFAULT_CONFIG.branding, name: 'X' } })
    const { result } = renderHook(() => useConfig())
    act(() => {
      result.current.reset()
    })
    expect(result.current.config).toEqual(DEFAULT_CONFIG)
    expect(localStorage.getItem(CONFIG_STORAGE_KEY)).toBeNull()
  })
})
