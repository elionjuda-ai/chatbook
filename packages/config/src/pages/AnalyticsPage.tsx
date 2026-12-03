import { useState } from 'react'
import { aggregateEvents, parseEvents } from '../config/events'
import type { EventStats } from '../config/events'
import { downloadJson } from '../config/storage'

export function AnalyticsPage() {
  const [raw, setRaw] = useState('')
  const [stats, setStats] = useState<EventStats | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const load = (text: string) => {
    setRaw(text)
    try {
      const { events, discarded } = parseEvents(JSON.parse(text))
      setStats(aggregateEvents(events))
      setMessage(
        discarded > 0
          ? `${events.length} evento(s) válido(s), ${discarded} descartado(s).`
          : `${events.length} evento(s) carregado(s).`,
      )
    } catch (error) {
      setStats(null)
      setMessage(`JSON inválido: ${error instanceof Error ? error.message : 'erro'}`)
    }
  }

  const onFile = async (file: File) => {
    load(await file.text())
  }

  const percent = stats ? Math.round(stats.handoffRate * 100) : 0

  return (
    <>
      <h1>Analytics</h1>
      <p className="cb-lead">
        O chatbook é 100% local — o painel não coleta nada. O site hospedeiro conecta{' '}
        <span className="cb-mono">onEvent</span> do widget ao que preferir e exporta o log aqui
        para análise.
      </p>

      <section className="cb-card">
        <h2>Importar eventos</h2>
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
        </div>
        <div className="cb-field">
          <label htmlFor="events-raw">Ou cole o JSON de eventos</label>
          <textarea
            id="events-raw"
            rows={6}
            value={raw}
            onChange={(event) => load(event.target.value)}
            placeholder='[ { "type": "open", "at": 1733200000000 }, … ]'
          />
        </div>
        {message && <div className="cb-alert cb-alert--warn">{message}</div>}
      </section>

      {stats && (
        <>
          <div className="cb-grid" style={{ marginBottom: '1rem' }}>
            <div className="cb-stat">
              <strong>{stats.opens}</strong>
              <span>aberturas do widget</span>
            </div>
            <div className="cb-stat">
              <strong>{stats.sends}</strong>
              <span>perguntas enviadas</span>
            </div>
            <div className="cb-stat">
              <strong>{stats.chips}</strong>
              <span>cliques em chips</span>
            </div>
            <div className="cb-stat">
              <strong>{percent}%</strong>
              <span>taxa de handoff (WhatsApp por pergunta)</span>
            </div>
            <div className="cb-stat">
              <strong>{stats.navigations}</strong>
              <span>cliques em imóveis</span>
            </div>
          </div>

          <section className="cb-card">
            <h2>Perguntas mais frequentes</h2>
            {stats.topTexts.length === 0 ? (
              <p className="cb-small cb-muted">Nenhuma mensagem registrada.</p>
            ) : (
              <table className="cb-table">
                <thead>
                  <tr>
                    <th>Texto</th>
                    <th>Vezes</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.topTexts.map((row) => (
                    <tr key={row.text}>
                      <td>{row.text}</td>
                      <td>{row.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <section className="cb-card">
            <h2>Reexportar</h2>
            <div className="cb-actions">
              <button
                type="button"
                className="cb-btn cb-btn--secondary"
                onClick={() => downloadJson('chatbook-analytics.json', stats)}
              >
                Baixar agregados (JSON)
              </button>
            </div>
          </section>
        </>
      )}
    </>
  )
}
