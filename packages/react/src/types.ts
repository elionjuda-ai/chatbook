import type { ComponentType, ReactNode } from 'react'
import type { ExtraIntentRule } from '@chatbook/core'

/** Componente opcional para links internos (ex.: Link do react-router). */
export type LinkComponent = ComponentType<{
  to: string
  className?: string
  children: ReactNode
}>

export interface ChatWidgetProps {
  /** Nome exibido no cabeçalho. Default: 'Assistente'. */
  brand?: string
  /** Subtítulo no cabeçalho. Default: 'respostas automáticas'. */
  subtitle?: string
  /** Chips de resposta rápida. Default: ['Ver imóveis', 'Preços', 'Disponibilidade', 'Falar no zap']. */
  chips?: string[]
  /** Texto de privacidade exibido no topo do log. */
  privacyNote?: string
  /** Caminho do catálogo publicado. Default: '/catalog.json'. */
  catalogUrl?: string
  /** Número usado quando nenhum imóvel/número está disponível. */
  defaultWhatsapp?: string
  /** Sinônimos extras por intenção (regras padrão vencem primeiro). */
  intentRules?: ExtraIntentRule[]
  /**
   * Resolve o href de um imóvel. Se ausente, links de imóvel não são renderizados.
   * Ex.: (slug) => `/imovel/${slug}`
   */
  propertyHref?: (slug: string) => string
  /** Componente para links internos. Default: <a>. Passe o Link do seu router. */
  LinkComponent?: LinkComponent
  /** Rotas onde o widget não aparece. Prefixos ('/admin') ou RegExp. Default: ['/admin', '/login']. */
  hiddenRoutes?: Array<string | RegExp>
  /** Pathname atual. Se omitido, usa window.location.pathname. */
  pathname?: string
  /** Rótulo de acessibilidade do lançador. Default: 'Abrir assistente'. */
  launcherLabel?: string
  /** Callback de eventos de interação (analytics do host). */
  onEvent?: (event: ChatbookEvent) => void
}

export interface PropertySuggestionProps {
  property: import('@chatbook/core').PublicProperty
  whatsappUrl: string
  /** Resolve o href do imóvel. Se ausente, o link interno não é renderizado. */
  propertyHref?: (slug: string) => string
  LinkComponent?: LinkComponent
}

/** Evento de interação do widget, para o host conectar analytics próprios. */
export interface ChatbookEvent {
  type: 'open' | 'close' | 'send' | 'chip' | 'whatsapp' | 'navigate' | 'reset'
  /** Texto enviado (só em 'send' e 'chip'). */
  text?: string
  /** Momento do evento (epoch ms). */
  at: number
}
