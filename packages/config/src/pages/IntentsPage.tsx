import { useState } from 'react'
import { DEFAULT_INTENT_RULES, INTENT_ORDER, classifyIntent } from '@chatbook/core'
import type { ChatIntent } from '@chatbook/core'
import type { IntentRuleConfig } from '../config/schema'
import { useConfig } from '../config/storage'

export function IntentsPage() {
  const { config, save } = useConfig()
  const [rules, setRules] = useState<IntentRuleConfig[]>(config.intents.extraRules)
  const [testInput, setTestInput] = useState('')
  const [saveMessage, setSaveMessage] = useState<string | null>(null)

  const updateRule = (index: number, patch: Partial<IntentRuleConfig>) => {
    setRules(rules.map((rule, i) => (i === index ? { ...rule, ...patch } : rule)))
  }

  const addRule = () => {
    setRules([...rules, { intent: 'fallback' === INTENT_ORDER[0] ? 'help' : 'recommend', pattern: '' }])
  }

  const removeRule = (index: number) => {
    setRules(rules.filter((_, i) => i !== index))
  }

  const onSave = () => {
    const next = { ...config, intents: { extraRules: rules } }
    const error = save(next)
    setSaveMessage(error ? `Erro: ${error}` : 'Sinônimos salvos.')
  }

  // Classificação ao vivo: padrão + extras digitados
  const classified: ChatIntent = classifyIntent(testInput, rules.filter((r) => r.pattern.trim()))

  const testResultClass =
    classified === 'fallback' ? 'cb-alert cb-alert--warn' : 'cb-alert cb-alert--ok'

  return (
    <>
      <h1>Intenções</h1>
      <p className="cb-lead">
        O motor tem 8 intenções com padrões fixos. Adicione sinônimos para o seu público — os
        padrões vencem primeiro, extras só entram quando nenhum padrão casa.
      </p>

      <section className="cb-card">
        <h2>Console de teste</h2>
        <div className="cb-field">
          <label htmlFor="intent-test">Frase do visitante</label>
          <input
            id="intent-test"
            type="text"
            value={testInput}
            onChange={(event) => setTestInput(event.target.value)}
            placeholder="ex.: quero alugar uma casa pra 6 pessoas"
          />
        </div>
        {testInput.trim() && (
          <div className={testResultClass}>
            Intenção classificada: <strong>{classified}</strong>
          </div>
        )}
      </section>

      <section className="cb-card">
        <h2>Padrões fixos (referência)</h2>
        <table className="cb-table">
          <thead>
            <tr>
              <th>Intenção</th>
              <th>Padrão</th>
            </tr>
          </thead>
          <tbody>
            {DEFAULT_INTENT_RULES.map((rule) => (
              <tr key={rule.intent}>
                <td>{rule.intent}</td>
                <td className="cb-mono">{rule.pattern}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="cb-card">
        <h2>Sinônimos customizados</h2>
        <p className="cb-small cb-muted">
          Regex sem acento (o texto é normalizado). Ex.: <span className="cb-mono">{'\\b(alugar|aluguel)\\b'}</span>
        </p>
        {rules.map((rule, index) => {
          let regexError: string | null = null
          if (rule.pattern.trim()) {
            try {
              new RegExp(rule.pattern, 'i')
            } catch {
              regexError = 'regex inválida'
            }
          }
          return (
            <div key={index} className="cb-rule-row">
              <select
                value={rule.intent}
                onChange={(event) => updateRule(index, { intent: event.target.value as IntentRuleConfig['intent'] })}
                aria-label={`Intenção da regra ${index + 1}`}
              >
                {INTENT_ORDER.filter((intent) => intent !== 'fallback').map((intent) => (
                  <option key={intent} value={intent}>
                    {intent}
                  </option>
                ))}
              </select>
              <input
                value={rule.pattern}
                onChange={(event) => updateRule(index, { pattern: event.target.value })}
                placeholder="\\b(alugar)\\b"
                aria-label={`Padrão da regra ${index + 1}`}
              />
              <button type="button" className="cb-btn cb-btn--danger cb-btn--small" onClick={() => removeRule(index)}>
                Remover
              </button>
              {regexError && <span className="cb-small" style={{ color: 'var(--cb-danger)' }}>{regexError}</span>}
            </div>
          )
        })}
        <div className="cb-actions">
          <button type="button" className="cb-btn cb-btn--secondary" onClick={addRule}>
            Adicionar sinônimo
          </button>
          <button type="button" className="cb-btn" onClick={onSave} disabled={rules.some((r) => !r.pattern.trim() || (testRegexInvalid(r.pattern)))}>
            Salvar sinônimos
          </button>
        </div>
        {saveMessage && (
          <div className={saveMessage.startsWith('Erro') ? 'cb-alert cb-alert--error' : 'cb-alert cb-alert--ok'} style={{ marginTop: '0.75rem' }}>
            {saveMessage}
          </div>
        )}
      </section>
    </>
  )
}

function testRegexInvalid(pattern: string): boolean {
  try {
    new RegExp(pattern, 'i')
    return false
  } catch {
    return true
  }
}
