import { useCallback, useState } from 'react'
import {
  DEFAULT_CONFIG,
  ChatbookConfigSchema,
  parseChatbookConfig,
} from './schema'
import type { ChatbookConfig } from './schema'

export const CONFIG_STORAGE_KEY = 'chatbook.config.v1'
export const CATALOG_STORAGE_KEY = 'chatbook.catalog.v1'

/** Lê a config salva. Inválida ou ausente volta para o padrão (com erro, se houver). */
export function readConfig(): { config: ChatbookConfig; error?: string } {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY)
    if (!raw) return { config: DEFAULT_CONFIG }
    const parsed = parseChatbookConfig(JSON.parse(raw))
    if (parsed.ok) return { config: parsed.config }
    return { config: DEFAULT_CONFIG, error: parsed.errors.join('; ') }
  } catch (error) {
    return { config: DEFAULT_CONFIG, error: error instanceof Error ? error.message : 'erro ao ler config' }
  }
}

/** Salva a config. Lança erro se inválida (o painel valida antes). */
export function writeConfig(config: ChatbookConfig): void {
  const result = ChatbookConfigSchema.safeParse(config)
  if (!result.success) {
    throw new Error(result.error.issues.map((i) => i.message).join('; '))
  }
  localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(result.data))
}

export function clearConfig(): void {
  localStorage.removeItem(CONFIG_STORAGE_KEY)
}

/** Catálogo em edição (para preview e dashboard). `null` quando nada foi importado. */
export function readStoredCatalog(): { ok: true; catalog: unknown[] } | { ok: false; error: string } | null {
  try {
    const raw = localStorage.getItem(CATALOG_STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return { ok: false, error: 'catálogo salvo não é um array' }
    return { ok: true, catalog: parsed }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'erro ao ler catálogo' }
  }
}

export function writeStoredCatalog(catalog: unknown[]): void {
  localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(catalog))
}

export function clearStoredCatalog(): void {
  localStorage.removeItem(CATALOG_STORAGE_KEY)
}

/** Hook da config: estado + salvar/resetar. Persiste a cada save. */
export function useConfig(): {
  config: ChatbookConfig
  error?: string
  save: (config: ChatbookConfig) => string | null
  reset: () => void
} {
  const [state, setState] = useState(readConfig)
  const save = useCallback((config: ChatbookConfig) => {
    try {
      writeConfig(config)
      setState({ config })
      return null
    } catch (error) {
      const message = error instanceof Error ? error.message : 'erro ao salvar'
      setState((prev) => ({ ...prev, error: message }))
      return message
    }
  }, [])
  const reset = useCallback(() => {
    clearConfig()
    setState({ config: DEFAULT_CONFIG })
  }, [])
  return { config: state.config, error: state.error, save, reset }
}

/** Dispara download de JSON no navegador. */
export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}
