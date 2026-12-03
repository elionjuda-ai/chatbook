import { useState } from 'react'
import { parsePublicCatalog } from '@chatbook/core'
import type { PublicProperty } from '@chatbook/core'
import { downloadJson, writeStoredCatalog, clearStoredCatalog } from '../config/storage'

type ParseOutcome =
  | { state: 'ok'; catalog: PublicProperty[]; inputCount: number }
  | { state: 'error'; errors: string[] }

export function CatalogPage() {
  const [raw, setRaw] = useState('')
  const [outcome, setOutcome] = useState<ParseOutcome | null>(null)

  const load = (text: string) => {
    setRaw(text)
    try {
      const data: unknown = JSON.parse(text)
      if (!Array.isArray(data)) {
        setOutcome({ state: 'error', errors: ['o JSON precisa ser um array de imóveis'] })
        return
      }
      const parsed = parsePublicCatalog(data)
      if (parsed.length === 0) {
        setOutcome({
          state: 'error',
          errors: [
            'nenhum imóvel válido: cada item precisa de name, slug, whatsappNumber, availableDates[], unavailableDates[] e active: true',
          ],
        })
        return
      }
      setOutcome({ state: 'ok', catalog: parsed, inputCount: data.length })
      writeStoredCatalog(parsed)
    } catch (error) {
      setOutcome({ state: 'error', errors: [error instanceof Error ? error.message : 'JSON inválido'] })
    }
  }

  const onFile = async (file: File) => {
    load(await file.text())
  }

  const clearAll = () => {
    clearStoredCatalog()
    setRaw('')
    setOutcome(null)
  }

  const catalog = outcome?.state === 'ok' ? outcome.catalog : []

  return (
    <>
      <h1>Catálogo</h1>
      <p className="cb-lead">
        Importe o JSON dos imóveis (allowlist público), valide e exporte como{' '}
        <span className="cb-mono">catalog.json</span> para a pasta <span className="cb-mono">public/</span> do
        site. Sem catálogo publicado, o widget entra em modo aviso — nunca mostra dados inventados.
      </p>

      <section className="cb-card">
        <h2>Importar</h2>
        <div className="cb-actions" style={{ marginBottom: '0.75rem', marginTop: 0 }}>
          <label className="cb-btn cb-btn--secondary">
            Abrir arquivo…
            <input
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) void onFile(file)
              }}
            />
          </label>
          <button type="button" className="cb-btn cb-btn--danger cb-btn--small" onClick={clearAll}>
            Limpar catálogo salvo
          </button>
        </div>
        <div className="cb-field">
          <label htmlFor="catalog-raw">Ou cole o JSON aqui</label>
          <textarea
            id="catalog-raw"
            rows={8}
            value={raw}
            onChange={(event) => load(event.target.value)}
            placeholder='[ { "id": "casa-1", "name": "Casa 1", … } ]'
          />
        </div>
      </section>

      {outcome?.state === 'error' && (
        <div className="cb-alert cb-alert--error">
          <strong>JSON inválido:</strong>
          <ul style={{ margin: '0.35rem 0 0', paddingLeft: '1.2rem' }}>
            {outcome.errors.slice(0, 10).map((err) => (
              <li key={err} className="cb-mono">{err}</li>
            ))}
          </ul>
        </div>
      )}

      {outcome?.state === 'ok' && (
        <>
          {outcome.catalog.length < outcome.inputCount && (
            <div className="cb-alert cb-alert--warn">
              {outcome.inputCount - outcome.catalog.length} de {outcome.inputCount} itens do JSON
              foram descartados (inválidos ou <span className="cb-mono">active: false</span>). O
              catálogo publicado leva apenas os {outcome.catalog.length} válidos.
            </div>
          )}
          <div className="cb-alert cb-alert--ok">
            Catálogo válido — {outcome.catalog.length} imóvel(is). Salvo no navegador para preview.
          </div>
          <section className="cb-card">
            <h2>Imóveis</h2>
            <table className="cb-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Slug</th>
                  <th>Cap.</th>
                  <th>Preço</th>
                  <th>WhatsApp</th>
                  <th>Ativo</th>
                </tr>
              </thead>
              <tbody>
                {catalog.map((property) => {
                  const price =
                    property.pricingMode === 'package'
                      ? property.packageRate
                      : property.dailyRate
                  return (
                    <tr key={property.id}>
                      <td>{property.name}</td>
                      <td className="cb-mono">{property.slug}</td>
                      <td>{property.capacity}</td>
                      <td>{typeof price === 'number' ? `R$ ${price}` : '—'}</td>
                      <td className="cb-mono">{property.whatsappNumber || '—'}</td>
                      <td>{property.active ? 'sim' : 'não'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <div className="cb-actions">
              <button
                type="button"
                className="cb-btn"
                onClick={() => downloadJson('catalog.json', catalog)}
              >
                Baixar catalog.json
              </button>
            </div>
          </section>
        </>
      )}
    </>
  )
}
