# Guia do Chatbook

Do zero ao assistente respondendo sobre os seus imóveis — em três passos, sem backend.

## Como funciona

```
site hospedeiro                chatbook                      WhatsApp
┌──────────────────┐   fetch   ┌──────────────────┐   link    ┌──────────┐
│  public/         │  ──────▶  │  @chatbook/react │  ──────▶  │ anfitrião│
│  catalog.json    │           │  (motor core)    │           └──────────┘
└──────────────────┘           └──────────────────┘
```

1. O widget busca `catalog.json` (arquivo estático no seu site).
2. Cada pergunta é classificada em uma das 8 intenções e respondida **deterministicamente** a partir do catálogo.
3. Quando a conversa precisa de um humano, o widget abre o WhatsApp com mensagem pré-preenchida.

Não há LLM, servidor, chave de API ou coleta de dados. Se o catálogo não souber responder, o motor diz isso e oferece o handoff — nunca inventa.

---

## Passo 1 — Criar o projeto

```bash
npx create-chatbook meu-site
cd meu-site
npm run dev
```

O scaffolder monta o widget com Vite + React (ou Next/Astro, se preferir). `public/catalog.json` vem vazio: o widget mostra o **modo aviso** até você publicar o catálogo.

## Passo 2 — Publicar o catálogo

O catálogo é um array de imóveis com **allowlist** — só campos públicos:

```json
[
  {
    "id": "casa-1",
    "name": "Casa do Lago",
    "slug": "casa-do-lago",
    "location": "São Carlos, SP",
    "shortDescription": "4 suítes, vista para o lago",
    "capacity": 10,
    "pricingMode": "daily",
    "dailyRate": 950,
    "cleaningFee": 150,
    "availableDates": [{ "start": "2026-12-20", "end": "2026-12-27" }],
    "unavailableDates": [],
    "whatsappNumber": "5516997643663",
    "active": true
  }
]
```

Regras do allowlist (`parsePublicCatalog`):

- obrigatórios: `name`, `slug`, `whatsappNumber`, `availableDates[]`, `unavailableDates[]`, `active: true`;
- itens sem isso, ou com `active: false`, são **descartados** (o painel mostra quantos);
- dados internos (financeiro, histórico, ganho) **nunca** entram no JSON público.

### Painel de configuração

```bash
npx @chatbook/config
```

O painel roda no navegador (porta 5174) e grava tudo no `localStorage`:

- **Catálogo** — cole ou importe o JSON; valide; baixe o `catalog.json` final;
- **Aparência** — nome, cores e textos, com preview do widget real;
- **Atendimento** — WhatsApp padrão e expediente;
- **Intenções** — teste frases no console e cadastre sinônimos;
- **Analytics** — importe eventos (ver Passo 4) para ver taxa de handoff e perguntas frequentes.

Salve o `catalog.json` em `public/` do seu site e pronto: o widget já responde.

## Passo 3 — Personalizar

```tsx
<ChatWidget
  brand="Casa28"
  subtitle="respostas automáticas"
  defaultWhatsapp="5516997643663"
  propertyHref={(slug) => `/imovel/${slug}`}
  LinkComponent={Link}           // do seu router (opcional)
  hiddenRoutes={['/admin']}
  intentRules={[{ intent: 'recommend', pattern: '\\bchale\\b' }]}
/>
```

Cores via CSS variables (prefixo `--chatbook-*`):

```css
:root {
  --chatbook-primary: #28312b;
  --chatbook-accent: #ad956f;
}
```

## Passo 4 — Analytics (opcional)

O chatbook não coleta nada. Para métricas próprias, conecte `onEvent`:

```tsx
const events: object[] = []
<ChatWidget onEvent={(e) => events.push(e)} />
```

Tipos de evento: `open`, `close`, `send`, `chip`, `whatsapp`, `navigate`, `reset` (com `text?` em `send`/`chip` e `at` em todos). Exporte esse array como JSON e importe na página **Analytics** do painel para ver aberturas, perguntas, taxa de handoff (cliques no WhatsApp por pergunta) e as perguntas mais frequentes — sinal direto do que faltou no catálogo.

---

## Expediente (handoff com horário)

O motor é determinístico e não consulta relógio de servidor. Quem aplica o expediente é o site hospedeiro:

```tsx
const config = { businessHours: { enabled: true, start: '08:00', end: '18:00', days: [1,2,3,4,5] } }

function isBusinessHours(now = new Date()) {
  const day = now.getDay()
  const minutes = now.getHours() * 60 + now.getMinutes()
  const [sh, sm] = config.businessHours.start.split(':').map(Number)
  const [eh, em] = config.businessHours.end.split(':').map(Number)
  return config.businessHours.days.includes(day) &&
    minutes >= sh * 60 + sm && minutes <= eh * 60 + em
}
```

Exporte a config do painel e use `afterHoursMessage` onde fizer sentido no seu site.

## Solução de problemas

| Sintoma | Causa provável | Correção |
| --- | --- | --- |
| Widget em "modo aviso" | `catalog.json` ausente, vazio ou com 0 itens válidos | Rode o painel, valide o catálogo e publique em `public/` |
| Nenhuma resposta sobre preços | `dailyRate`/`packageRate` ausentes no catálogo | Preencha `pricingMode` + taxa |
| Chip "Falar no zap" sem número | `defaultWhatsapp` não configurado e imóvel sem `whatsappNumber` | Configure no painel (Atendimento) |
| Sinônimo não funciona | Regex inválida (o painel valida) ou padrão fixo já capturou a frase | Padrões vencem primeiro; teste no console da página Intenções |

## Atalhos de API

```ts
// usar o motor direto (sem UI)
import { answer, extractSlots, classifyIntent } from '@chatbook/core'
```

Consulte os READMEs de cada pacote: [`@chatbook/core`](../packages/core/), [`@chatbook/react`](../packages/react/), [`@chatbook/config`](../packages/config/), [`create-chatbook`](../packages/create-chatbook/).
