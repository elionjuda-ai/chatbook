import { z } from 'zod'
import { INTENT_ORDER } from '@chatbook/core'

const HEX = /^#[0-9a-fA-F]{6}$/
const WHATSAPP_DIGITS = /^\d{10,15}$/
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

/** Intenções que aceitam sinônimos customizados (fallback não é editável). */
const EDITABLE_INTENTS = INTENT_ORDER.filter((intent) => intent !== 'fallback') as [
  (typeof INTENT_ORDER)[number],
  ...(typeof INTENT_ORDER)[number][],
]

export const PRIVACY_NOTE_DEFAULT =
  'Assistente automático. Suas mensagens ficam apenas neste navegador e não são enviadas a servidores. Ao clicar no WhatsApp, você vai conversar com o anfitrião.'

export const IntentRuleSchema = z.object({
  intent: z.enum(EDITABLE_INTENTS),
  /** Fonte de regex, sem acento (o texto do usuário é normalizado). Ex.: '\\b(alugar)\\b'. */
  pattern: z
    .string()
    .min(1, 'padrão obrigatório')
    .max(200, 'padrão muito longo (máx. 200)')
    .refine((value) => {
      try {
        new RegExp(value, 'i')
        return true
      } catch {
        return false
      }
    }, 'regex inválida'),
})

export const BrandingSchema = z.object({
  name: z.string().min(1, 'nome obrigatório').max(60).default('Assistente'),
  subtitle: z.string().max(120).default('respostas automáticas'),
  privacyNote: z.string().max(400).default(PRIVACY_NOTE_DEFAULT),
  primary: z.string().regex(HEX, 'use #RRGGBB').default('#28312b'),
  accent: z.string().regex(HEX, 'use #RRGGBB').default('#ad956f'),
  /** Imagem em data URL (máx. ~150 KB). Opcional — usada pelo host se quiser. */
  avatarDataUrl: z
    .string()
    .max(200_000, 'imagem grande demais (máx. ~150 KB)')
    .refine((value) => value === '' || value.startsWith('data:image/'), 'use uma imagem em data URL')
    .optional(),
})

export const BusinessHoursSchema = z.object({
  enabled: z.boolean().default(false),
  start: z.string().regex(TIME, 'use HH:MM').default('08:00'),
  end: z.string().regex(TIME, 'use HH:MM').default('18:00'),
  /** Dias da semana (0=domingo … 6=sábado). */
  days: z.array(z.number().int().min(0).max(6)).max(7).default([1, 2, 3, 4, 5]),
})

export const HandoffSchema = z.object({
  /** Número padrão, só dígitos com DDI (ex.: 5516997643663). */
  defaultWhatsapp: z.string().regex(WHATSAPP_DIGITS, '10 a 15 dígitos com DDI, só números'),
  businessHours: BusinessHoursSchema.default({}),
  /** Mensagem mostrada pelo host fora do expediente (informativo; quem aplica é o host). */
  afterHoursMessage: z
    .string()
    .max(300)
    .default('Nosso atendimento pelo WhatsApp funciona em horário comercial. Deixe sua mensagem!'),
})

export const ChatbookConfigSchema = z.object({
  version: z.literal(1),
  branding: BrandingSchema.default({}),
  handoff: HandoffSchema,
  intents: z
    .object({
      extraRules: z.array(IntentRuleSchema).max(100, 'máximo de 100 regras').default([]),
    })
    .default({}),
})

export type ChatbookConfig = z.infer<typeof ChatbookConfigSchema>
export type BrandingConfig = z.infer<typeof BrandingSchema>
export type HandoffConfig = z.infer<typeof HandoffSchema>
export type IntentRuleConfig = z.infer<typeof IntentRuleSchema>

/** Config padrão: só exige o WhatsApp para ficar completa. */
export const DEFAULT_CONFIG: ChatbookConfig = ChatbookConfigSchema.parse({
  version: 1,
  handoff: { defaultWhatsapp: '5516997643663' },
})

/** Valida um objeto desconhecido (JSON importado). Retorna config ou lista de erros. */
export function parseChatbookConfig(
  data: unknown,
): { ok: true; config: ChatbookConfig } | { ok: false; errors: string[] } {
  const result = ChatbookConfigSchema.safeParse(data)
  if (result.success) return { ok: true, config: result.data }
  const errors = result.error.issues.map((issue) => {
    const path = issue.path.join('.') || '(raiz)'
    return `${path}: ${issue.message}`
  })
  return { ok: false, errors }
}
