import type { ChatIntent } from './types/chat'

/** Ordem de prioridade das intenções (a primeira que casar vence). */
export const INTENT_ORDER: ChatIntent[] = [
  'contact',
  'availability',
  'pricing',
  'recommend',
  'capacity',
  'greeting',
  'thanks',
  'help',
  'fallback',
]

/** Normaliza para comparação: sem acento, minúsculas, espaços colapsados. */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
}

/** Regra extra de intenção: regex como string (fonte do painel de config). */
export interface ExtraIntentRule {
  intent: ChatIntent
  /** Fonte da regex, ex.: '\\b(alugar|aluguel)\\b'. Sem acento (o texto é normalizado). */
  pattern: string
}

interface CompiledIntentRule {
  intent: ChatIntent
  pattern: RegExp
}

/** Regras padrão, expostas para o painel (documentação/teste). */
export const DEFAULT_INTENT_RULES: readonly ExtraIntentRule[] = [
  { intent: 'contact', pattern: '\\b(falar|zap|whatsapp|contato|fone|telefone)\\b' },
  { intent: 'availability', pattern: '\\b(disponivel|disponibilidade|livre|vaga|reservar|datas?|ocupad|horario)\\b' },
  { intent: 'pricing', pattern: '\\b(quanto|preco|valor|custa|diaria|pacote|taxa|valor)\\b' },
  { intent: 'recommend', pattern: '\\b(sugira|sugere|indique|imoveis?|opcoes|acomodacao)\\b' },
  { intent: 'capacity', pattern: '\\b(pessoas|hospedes|casal|familia|grupo|quartos|cabem|cabe)\\b' },
  { intent: 'greeting', pattern: '\\b(oi|ola|bom dia|boa tarde|boa noite)\\b' },
  { intent: 'thanks', pattern: '\\b(valeu|obrigad\\w*|brigad\\w*)\\b' },
  { intent: 'help', pattern: '\\b(ajuda|ajude|como funciona)\\b' },
]

// Ordem importa: a primeira regra que casar vence.
const RULES: CompiledIntentRule[] = DEFAULT_INTENT_RULES.map((rule) => ({
  intent: rule.intent,
  pattern: new RegExp(rule.pattern),
}))

/** Compila regras extras, descartando as inválidas (nunca lança). */
function compileExtraRules(extraRules?: readonly ExtraIntentRule[]): CompiledIntentRule[] {
  if (!extraRules || extraRules.length === 0) return []
  const compiled: CompiledIntentRule[] = []
  for (const rule of extraRules) {
    try {
      compiled.push({ intent: rule.intent, pattern: new RegExp(rule.pattern, 'i') })
    } catch {
      // Regex inválida é ignorada — o painel valida antes de salvar.
    }
  }
  return compiled
}

/**
 * Classifica a intenção. Regras padrão vencem primeiro; regras extras
 * (sinônimos customizados) só são testadas se nenhuma padrão casar.
 */
export function classifyIntent(
  input: string,
  extraRules?: readonly ExtraIntentRule[],
): ChatIntent {
  const text = normalize(input)
  if (!text) return 'fallback'
  for (const rule of RULES) {
    if (rule.pattern.test(text)) return rule.intent
  }
  for (const rule of compileExtraRules(extraRules)) {
    if (rule.pattern.test(text)) return rule.intent
  }
  return 'fallback'
}
