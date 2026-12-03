import { useMemo, useState } from 'react'
import { ChatWidget } from '@chatbook/react'
import type { ChatbookEvent } from '@chatbook/react'
import { PRIVACY_NOTE_DEFAULT } from '../config/schema'
import type { BrandingConfig } from '../config/schema'
import { readStoredCatalog, useConfig } from '../config/storage'

export function BrandingPage() {
  const { config, save } = useConfig()
  const [draft, setDraft] = useState<BrandingConfig>(config.branding)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)

  const stored = readStoredCatalog()
  const catalog = stored?.ok ? stored.catalog : []

  // Serve o catálogo em edição ao widget de preview via blob URL.
  const catalogUrl = useMemo(
    () =>
      catalog.length > 0
        ? URL.createObjectURL(new Blob([JSON.stringify(catalog)], { type: 'application/json' }))
        : '/catalog.json',
    [catalog],
  )

  const update = (patch: Partial<BrandingConfig>) => {
    setDraft({ ...draft, ...patch })
  }

  const onSave = () => {
    const error = save({ ...config, branding: draft })
    setSaveMessage(error ? `Erro: ${error}` : 'Aparência salva.')
  }

  const onEvent = (event: ChatbookEvent) => {
    // O preview registra no console para quem estiver inspecionando.
    console.debug('[chatbook preview]', event.type)
  }

  return (
    <>
      <h1>Aparência</h1>
      <p className="cb-lead">
        Nome, cores e textos do widget. O preview abaixo é o widget real do{' '}
        <span className="cb-mono">@chatbook/react</span> com o catálogo em edição.
      </p>

      <div className="cb-field-row">
        <div className="cb-field">
          <label htmlFor="brand-name">Nome (cabeçalho)</label>
          <input id="brand-name" type="text" value={draft.name} onChange={(e) => update({ name: e.target.value })} />
        </div>
        <div className="cb-field">
          <label htmlFor="brand-subtitle">Subtítulo</label>
          <input
            id="brand-subtitle"
            type="text"
            value={draft.subtitle}
            onChange={(e) => update({ subtitle: e.target.value })}
          />
        </div>
      </div>

      <div className="cb-field-row">
        <div className="cb-field">
          <label htmlFor="brand-primary">Cor primária</label>
          <input
            id="brand-primary"
            type="color"
            value={draft.primary}
            onChange={(e) => update({ primary: e.target.value })}
          />
        </div>
        <div className="cb-field">
          <label htmlFor="brand-accent">Cor de destaque</label>
          <input
            id="brand-accent"
            type="color"
            value={draft.accent}
            onChange={(e) => update({ accent: e.target.value })}
          />
        </div>
      </div>

      <div className="cb-field">
        <label htmlFor="brand-privacy">Texto de privacidade</label>
        <textarea
          id="brand-privacy"
          rows={3}
          value={draft.privacyNote}
          onChange={(e) => update({ privacyNote: e.target.value })}
        />
        <button
          type="button"
          className="cb-btn cb-btn--secondary cb-btn--small"
          onClick={() => update({ privacyNote: PRIVACY_NOTE_DEFAULT })}
        >
          Restaurar texto padrão
        </button>
      </div>

      <div className="cb-actions" style={{ marginBottom: '1rem' }}>
        <button type="button" className="cb-btn" onClick={onSave}>
          Salvar aparência
        </button>
        {saveMessage && <span className="cb-small cb-muted">{saveMessage}</span>}
      </div>

      {/* Sobrescreve as CSS vars do widget no escopo do preview */}
      <style>{`.cb-preview-shell .chatbook-launcher, .cb-preview-shell .chatbook-panel {
        --chatbook-primary: ${draft.primary};
        --chatbook-accent: ${draft.accent};
      }`}</style>

      <section className="cb-card">
        <h2>Preview ao vivo</h2>
        <p className="cb-small cb-muted">
          {catalog.length > 0
            ? `Preview com ${catalog.length} imóvel(is) do catálogo em edição.`
            : 'Sem catálogo em edição: o preview mostra o modo aviso.'}
        </p>
        <div className="cb-preview-shell">
          <ChatWidget
            brand={draft.name}
            subtitle={draft.subtitle}
            privacyNote={draft.privacyNote}
            catalogUrl={catalogUrl}
            defaultWhatsapp={config.handoff.defaultWhatsapp}
            intentRules={config.intents.extraRules}
            hiddenRoutes={[]}
            onEvent={onEvent}
          />
        </div>
      </section>
    </>
  )
}
