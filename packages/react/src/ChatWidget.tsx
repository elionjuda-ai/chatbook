import { useCallback, useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import type { ChatAction, PublicProperty } from '@chatbook/core'
import { buildWhatsAppUrl, normalizeWhatsAppNumber } from '@chatbook/core'
import { useChatbook } from './useChatbook'
import './chatbook.css'
import { PropertySuggestion } from './PropertySuggestion'
import type { ChatWidgetProps, ChatbookEvent } from './types'

const SAFE_WHATSAPP = /^https:\/\/wa\.me\/\d{10,15}(\?text=.*)?$/
const DEFAULT_CHIPS = ['Ver imóveis', 'Preços', 'Disponibilidade', 'Falar no zap']
const DEFAULT_HIDDEN_ROUTES: Array<string | RegExp> = ['/admin', '/login']

function safeWhatsAppUrl(url: string): string | null {
  return SAFE_WHATSAPP.test(url) ? url : null
}

function isHidden(pathname: string, routes: Array<string | RegExp>): boolean {
  return routes.some((route) =>
    typeof route === 'string' ? pathname.startsWith(route) : route.test(pathname),
  )
}

export function ChatWidget({
  brand = 'Assistente',
  subtitle = 'respostas automáticas',
  chips = DEFAULT_CHIPS,
  privacyNote = 'Assistente automático. Suas mensagens ficam apenas neste navegador e não são enviadas a servidores. Ao clicar no WhatsApp, você vai conversar com o anfitrião.',
  catalogUrl = '/catalog.json',
  defaultWhatsapp,
  intentRules,
  propertyHref,
  LinkComponent,
  hiddenRoutes = DEFAULT_HIDDEN_ROUTES,
  pathname,
  launcherLabel = 'Abrir assistente',
  onEvent,
}: ChatWidgetProps) {
  const currentPath = pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/')
  const visible = !isHidden(currentPath, hiddenRoutes)
  const chat = useChatbook({ catalogUrl, brand, defaultWhatsapp, intentRules })
  const { open, setOpen, draft, setDraft, inputRef, launcherRef, send, reset, unavailable, catalog, messages, maxLength } = chat

  const emit = useCallback(
    (type: ChatbookEvent['type'], text?: string) => {
      onEvent?.({ type, text, at: Date.now() })
    },
    [onEvent],
  )

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        launcherRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, setOpen, launcherRef])

  const submit = useCallback(
    (event: FormEvent) => {
      event.preventDefault()
      send(draft)
      emit('send', draft)
      setDraft('')
    },
    [draft, send, emit, setDraft],
  )

  if (!visible) return null

  const genericUrl = `https://wa.me/${normalizeWhatsAppNumber()}`

  const renderAction = (action: ChatAction, index: number): ReactNode => {
    if (action.type === 'chip') {
      return (
        <button
          key={index}
          type="button"
          className="chatbook-chip"
          onClick={() => {
            send(action.prompt)
            emit('chip', action.prompt)
          }}
        >
          {action.prompt}
        </button>
      )
    }
    if (action.type === 'whatsapp') {
      const url = safeWhatsAppUrl(action.url)
      if (!url) return null
      return (
        <a
          key={index}
          className="chatbook-wa"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => emit('whatsapp')}
        >
          Falar no WhatsApp
        </a>
      )
    }
    if (action.type === 'navigate' && propertyHref) {
      const slug = action.to.replace(/^\/imovel\//, '')
      const href = propertyHref(slug)
      if (href) {
        const onClick = () => emit('navigate', slug)
        return LinkComponent ? (
          <LinkComponent key={index} className="chatbook-link" to={href}>
            Ver imóvel
          </LinkComponent>
        ) : (
          <a key={index} className="chatbook-link" href={href} onClick={onClick}>
            Ver imóvel
          </a>
        )
      }
    }
    return null
  }

  return (
    <>
      {!open && (
        <button
          ref={launcherRef}
          type="button"
          className="chatbook-launcher"
          aria-label={launcherLabel}
          aria-expanded={false}
          onClick={() => {
            setOpen(true)
            emit('open')
          }}
        >
          💬
        </button>
      )}

      {open && (
        <section className="chatbook-panel" role="dialog" aria-label={brand}>
          <header className="chatbook-head">
            <div>
              <strong>{brand}</strong>
              <span className="chatbook-small chatbook-muted">{subtitle}</span>
            </div>
            <button
              type="button"
              className="chatbook-close"
              aria-label="Fechar assistente"
              onClick={() => {
                setOpen(false)
                launcherRef.current?.focus()
                emit('close')
              }}
            >
              ×
            </button>
          </header>

          <div className="chatbook-log" role="log" aria-live="polite">
            <p className="chatbook-privacy">{privacyNote}</p>

            {unavailable ? (
              <div className="chatbook-bubble chatbook-bubble--bot">
                <p>O catálogo ainda não foi publicado neste site. Fale com a gente no WhatsApp para saber sobre os imóveis.</p>
                <a
                  className="chatbook-wa"
                  href={genericUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => emit('whatsapp')}
                >
                  Falar no WhatsApp
                </a>
              </div>
            ) : (
              messages.map((message) => {
                const properties = (message.propertySlugs ?? [])
                  .map((slug) => catalog.find((p) => p.slug === slug))
                  .filter((p): p is PublicProperty => Boolean(p))
                return (
                  <div key={message.id} className={`chatbook-bubble chatbook-bubble--${message.role}`}>
                    <p>{message.text}</p>
                    {properties.map((property) => {
                      const wa = message.actions?.find(
                        (action) => action.type === 'whatsapp' && action.propertySlug === property.slug,
                      )
                      const url = wa && wa.type === 'whatsapp' ? wa.url : buildWhatsAppUrl(property, 'info')
                      return (
                        <PropertySuggestion
                          key={property.slug}
                          property={property}
                          whatsappUrl={safeWhatsAppUrl(url) ?? genericUrl}
                          propertyHref={propertyHref}
                          LinkComponent={LinkComponent}
                        />
                      )
                    })}
                    {message.actions?.map(renderAction)}
                  </div>
                )
              })
            )}
          </div>

          {!unavailable && (
            <div className="chatbook-chips" aria-label="Perguntas rápidas">
              {chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  className="chatbook-chip"
                  onClick={() => {
                    send(chip)
                    emit('chip', chip)
                  }}
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          <form className="chatbook-form" onSubmit={submit}>
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={unavailable ? 'Catálogo não publicado' : 'Escreva sua pergunta…'}
              aria-label="Sua pergunta"
              maxLength={maxLength}
              disabled={unavailable}
            />
            <button type="submit" disabled={unavailable}>Enviar</button>
          </form>
          <button
            type="button"
            className="chatbook-clear"
            onClick={() => {
              reset()
              emit('reset')
            }}
          >
            Limpar conversa
          </button>
        </section>
      )}
    </>
  )
}
