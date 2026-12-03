# @chatbook/core

Motor determinístico do Chatbook — intenções, extração de slots, disponibilidade de datas e geração de respostas. **Sem UI, sem rede, sem estado global.**

## Instalação

```bash
npm install @chatbook/core
```

## Uso básico

```ts
import { answer, extractSlots, type PublicProperty } from '@chatbook/core'

const catalog: PublicProperty[] = /* fetch('/catalog.json') */

const slots = extractSlots('quero alugar uma casa pra 6 pessoas')
const reply = answer('quanto custa?', slots, catalog)
// → resposta determinística sobre preços do catálogo
```

### Brand-aware (opcional)

```ts
import { answer, type EngineOptions } from '@chatbook/core'

const options: EngineOptions = {
  brand: 'Casa28',
  defaultWhatsapp: '5516997643663',
  extraIntentRules: [{ intent: 'recommend', pattern: '\\bchale\\b' }],
}

const reply = answer(input, slots, catalog, new Date(), options)
```

## API principal

| Export | Descrição |
| --- | --- |
| `answer(input, slots, catalog, now?, options?)` | Gera a resposta para a pergunta do visitante. |
| `classifyIntent(input, extraRules?)` | Classifica em uma das 8 intenções. Regras padrão vencem primeiro; extras só entram se nenhum padrão casar. Regex inválida é ignorada silenciosamente. |
| `extractSlots(input)` | Extrai pessoas, data, duração, imóvel citado. |
| `DEFAULT_INTENT_RULES` / `INTENT_ORDER` | Regras padrão (fontes de regex) e ordem das intenções. |
| `buildPublicCatalog(properties)` | Converte imóveis de origem em catálogo público (allowlist estrita). |
| `parsePublicCatalog(value)` | Filtra itens válidos e ativos de um JSON desconhecido. |
| `isDateAvailable` / `isRangeAvailable` / `findAlternativeProperties` | Disponibilidade por datas. |
| `buildWhatsAppUrl` / `normalizeWhatsAppNumber` | Handoff para WhatsApp. |
| `useChat(catalog, options?)` / `useCatalog(url)` | Hooks React (sem renderização). |

## Intenções

`recommend`, `pricing`, `availability`, `location`, `amenities`, `help`, `greeting`, `thanks`, `fallback` (padrões em `DEFAULT_INTENT_RULES`; o texto é normalizado — sem acento, minúsculas).

## Qualidade

- Vitest com **gate de cobertura ≥ 80%**.
- Build multi-entry (`index`, `hooks`, `utils`) com `zod` externalizado (peerDependency `^3.22.0`).

## Licença

MIT
