import { useState } from 'react'
import type { HandoffConfig } from '../config/schema'
import { useConfig } from '../config/storage'

const DAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export function HandoffPage() {
  const { config, save } = useConfig()
  const [draft, setDraft] = useState<HandoffConfig>(config.handoff)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)

  const update = (patch: Partial<HandoffConfig>) => setDraft({ ...draft, ...patch })
  const updateHours = (patch: Partial<HandoffConfig['businessHours']>) =>
    setDraft({ ...draft, businessHours: { ...draft.businessHours, ...patch } })

  const toggleDay = (day: number) => {
    const days = draft.businessHours.days.includes(day)
      ? draft.businessHours.days.filter((d) => d !== day)
      : [...draft.businessHours.days, day].sort()
    updateHours({ days })
  }

  const onSave = () => {
    const error = save({ ...config, handoff: draft })
    setSaveMessage(error ? `Erro: ${error}` : 'Atendimento salvo.')
  }

  const whatsappValid = /^\d{10,15}$/.test(draft.defaultWhatsapp)

  return (
    <>
      <h1>Atendimento</h1>
      <p className="cb-lead">
        Para onde o visitante vai quando clica no WhatsApp e quando isso acontece. O número padrão
        é usado quando um imóvel não tem o próprio número.
      </p>

      <section className="cb-card">
        <h2>WhatsApp padrão</h2>
        <div className="cb-field">
          <label htmlFor="handoff-whatsapp">Número (só dígitos, com DDI)</label>
          <input
            id="handoff-whatsapp"
            type="text"
            className="cb-mono"
            value={draft.defaultWhatsapp}
            onChange={(e) => update({ defaultWhatsapp: e.target.value.replace(/\D/g, '') })}
            placeholder="5516997643663"
          />
          {!whatsappValid && (
            <span className="cb-small" style={{ color: 'var(--cb-danger)' }}>
              10 a 15 dígitos, só números (DDI + DDD + número).
            </span>
          )}
        </div>
        <p className="cb-small cb-muted">
          Cada imóvel pode ter o próprio número no catálogo (<span className="cb-mono">whatsappNumber</span>).
          O padrão aqui cobre o resto.
        </p>
      </section>

      <section className="cb-card">
        <h2>Expediente</h2>
        <div className="cb-field">
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--cb-text)' }}>
            <input
              type="checkbox"
              checked={draft.businessHours.enabled}
              onChange={(e) => updateHours({ enabled: e.target.checked })}
            />
            Configurar horário de atendimento
          </label>
        </div>

        {draft.businessHours.enabled && (
          <>
            <div className="cb-field-row">
              <div className="cb-field">
                <label htmlFor="hours-start">Início</label>
                <input
                  id="hours-start"
                  type="time"
                  value={draft.businessHours.start}
                  onChange={(e) => updateHours({ start: e.target.value })}
                />
              </div>
              <div className="cb-field">
                <label htmlFor="hours-end">Fim</label>
                <input
                  id="hours-end"
                  type="time"
                  value={draft.businessHours.end}
                  onChange={(e) => updateHours({ end: e.target.value })}
                />
              </div>
            </div>
            <div className="cb-field">
              <label>Dias de atendimento</label>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {DAY_LABELS.map((label, day) => (
                  <label
                    key={day}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      fontSize: '0.82rem',
                      color: 'var(--cb-text)',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={draft.businessHours.days.includes(day)}
                      onChange={() => toggleDay(day)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>
            <div className="cb-field">
              <label htmlFor="after-hours">Mensagem fora do expediente</label>
              <textarea
                id="after-hours"
                rows={2}
                value={draft.afterHoursMessage}
                onChange={(e) => update({ afterHoursMessage: e.target.value })}
              />
            </div>
            <p className="cb-small cb-muted">
              Quem aplica o expediente é o site hospedeiro (o chatbook é determinístico e não
              consulta relógio de servidor). A config exporta os valores; o template do{' '}
              <span className="cb-mono">create-chatbook</span> mostra o exemplo de uso.
            </p>
          </>
        )}
      </section>

      <div className="cb-actions">
        <button type="button" className="cb-btn" onClick={onSave} disabled={!whatsappValid}>
          Salvar atendimento
        </button>
        {saveMessage && <span className="cb-small cb-muted">{saveMessage}</span>}
      </div>
    </>
  )
}
