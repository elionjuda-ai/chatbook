import { downloadJson, readStoredCatalog, useConfig } from '../config/storage'
import { DEFAULT_INTENT_RULES } from '@chatbook/core'

export function DashboardPage() {
  const { config, error } = useConfig()
  const stored = readStoredCatalog()
  const catalogCount = stored?.ok ? stored.catalog.length : 0

  const snippet = `import { ChatWidget } from '@chatbook/react'
import '@chatbook/react/styles.css'

<ChatWidget
  brand="${config.branding.name}"
  defaultWhatsapp="${config.handoff.defaultWhatsapp}"
  propertyHref={(slug) => \`/imovel/\${slug}\`}
  onEvent={(event) => { /* analytics */ }}
/>`

  return (
    <>
      <h1>Dashboard</h1>
      <p className="cb-lead">
        Estado atual do chatbook neste navegador. A config vive no localStorage e é exportada
        como <span className="cb-mono">chatbook.config.json</span>; o catálogo vira{' '}
        <span className="cb-mono">public/catalog.json</span> no site.
      </p>

      {error && <div className="cb-alert cb-alert--error">Config salva inválida: {error}</div>}
      {stored && !stored.ok && (
        <div className="cb-alert cb-alert--warn">Catálogo salvo com problema: {stored.error}</div>
      )}

      <div className="cb-grid" style={{ marginBottom: '1rem' }}>
        <div className="cb-stat">
          <strong>{catalogCount}</strong>
          <span>imóveis no catálogo em edição</span>
        </div>
        <div className="cb-stat">
          <strong>{config.intents.extraRules.length}</strong>
          <span>sinônimos customizados</span>
        </div>
        <div className="cb-stat">
          <strong>{DEFAULT_INTENT_RULES.length + config.intents.extraRules.length}</strong>
          <span>regras de intenção (padrão + extras)</span>
        </div>
        <div className="cb-stat">
          <strong>{config.handoff.businessHours.enabled ? 'Sim' : 'Não'}</strong>
          <span>expediente configurado</span>
        </div>
      </div>

      <section className="cb-card">
        <h2>Exportar</h2>
        <p className="cb-small cb-muted">
          Baixe os artefatos e coloque-os no seu site: a config alimenta as props do widget, o
          catálogo vai para <span className="cb-mono">public/catalog.json</span>.
        </p>
        <div className="cb-actions">
          <button
            type="button"
            className="cb-btn"
            onClick={() => downloadJson('chatbook.config.json', config)}
          >
            Baixar chatbook.config.json
          </button>
          {stored?.ok && (
            <button
              type="button"
              className="cb-btn cb-btn--secondary"
              onClick={() => downloadJson('catalog.json', stored.catalog)}
            >
              Baixar catalog.json
            </button>
          )}
        </div>
      </section>

      <section className="cb-card">
        <h2>Como conectar no site</h2>
        <pre className="cb-mono" style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{snippet}</pre>
      </section>
    </>
  )
}
