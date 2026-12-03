import { useCallback, useEffect, useRef, useState } from 'react'
import type { ExtraIntentRule } from '@chatbook/core'
import { useCatalog, useChat } from '@chatbook/core'

const SEND_COOLDOWN_MS = 300
const MAX_INPUT_LENGTH = 500

export interface ChatbookOptions {
  /** Caminho do catálogo publicado. Default: '/catalog.json'. */
  catalogUrl?: string
  /** Marca citada em respostas do motor (ex.: saudação). Opcional. */
  brand?: string
  /** Número usado quando nenhum imóvel/número está disponível. */
  defaultWhatsapp?: string
  /** Sinônimos extras por intenção (regras padrão vencem primeiro). */
  intentRules?: ExtraIntentRule[]
}

export interface ChatbookApi {
  messages: ReturnType<typeof useChat>['messages']
  slots: ReturnType<typeof useChat>['slots']
  catalog: ReturnType<typeof useCatalog>['catalog']
  catalogSource: ReturnType<typeof useCatalog>['source']
  catalogLoading: boolean
  unavailable: boolean
  open: boolean
  setOpen: (open: boolean) => void
  draft: string
  setDraft: (draft: string) => void
  inputRef: React.RefObject<HTMLInputElement | null>
  launcherRef: React.RefObject<HTMLButtonElement | null>
  /** Envia com debounce de 300ms (anti duplo clique). Texto limitado a 500 chars. */
  send: (text: string) => void
  reset: () => void
  maxLength: number
}

/**
 * Composição de alto nível do chatbook: catálogo + motor + estado de UI.
 * Sem router, sem backend — o estado vive em memória do navegador.
 */
export function useChatbook(options: ChatbookOptions = {}): ChatbookApi {
  const { catalogUrl = '/catalog.json' } = options
  const { catalog, source, loading } = useCatalog(catalogUrl)
  const { messages, slots, send, reset } = useChat(catalog, {
    brand: options.brand,
    defaultWhatsapp: options.defaultWhatsapp,
    extraIntentRules: options.intentRules,
  })
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const launcherRef = useRef<HTMLButtonElement>(null)
  const lastSentRef = useRef(0)

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  const throttledSend = useCallback(
    (text: string) => {
      const now = Date.now()
      if (now - lastSentRef.current < SEND_COOLDOWN_MS) return
      lastSentRef.current = now
      send(text)
    },
    [send],
  )

  // Catálogo vazio também conta como indisponível: modo aviso, nunca um motor sem imóveis.
  const unavailable = loading || source !== 'published' || catalog.length === 0

  return {
    messages,
    slots,
    catalog,
    catalogSource: source,
    catalogLoading: loading,
    unavailable,
    open,
    setOpen,
    draft,
    setDraft,
    inputRef,
    launcherRef,
    send: throttledSend,
    reset,
    maxLength: MAX_INPUT_LENGTH,
  }
}
