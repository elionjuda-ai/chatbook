# Chatbook

Assistente público determinístico para imóveis — **zero backend, zero LLM, zero coleta de dados**. O visitante pergunta sobre imóveis, preços e disponibilidade; o motor responde com base em um catálogo JSON publicado como arquivo estático e faz handoff para o WhatsApp.

## Pacotes

| Pacote | Descrição |
| --- | --- |
| [`@chatbook/core`](packages/core/) | Motor determinístico: intenções, slots, disponibilidade, respostas. Sem UI. |
| [`@chatbook/react`](packages/react/) | `ChatWidget` pronto (launcher, painel, chips, handoff) + CSS variables. |
| [`@chatbook/config`](packages/config/) | Painel admin SPA: catálogo, branding, handoff, sinônimos e analytics. |
| [`create-chatbook`](packages/create-chatbook/) | `npx create-chatbook meu-projeto` — scaffolder com templates Vite/Next/Astro. |

## Quickstart

```bash
# 1. Novo projeto com o widget montado
npx create-chatbook meu-site

# 2. Publique o catálogo (painel roda no navegador, nada é enviado a servidores)
npx @chatbook/config
#    → importe o JSON dos imóveis → baixe catalog.json → cole em public/
```

Sem catálogo publicado, o widget entra em **modo aviso** — nunca inventa dados.

## Desenvolvimento do monorepo

```bash
npm install          # npm workspaces + Turborepo
npm run build        # turbo run build (todos os pacotes)
npm run test         # vitest em todos os pacotes
npm run lint         # oxlint em todos os pacotes
```

Requisitos: Node ≥ 20. O gerenciador é **npm** (workspaces); o Turborepo orquestra o cache.

## Garantias do projeto

- **Determinístico:** mesma pergunta + mesmo catálogo = mesma resposta. Sem chamadas de rede em runtime (só o fetch do `catalog.json`).
- **Allowlist:** o catálogo público contém apenas campos aprovados. Dados internos (financeiro, histórico) nunca vazam — a conversão acontece em `buildPublicCatalog`.
- **Privacidade:** nada é coletado. O painel de config vive no `localStorage`; analytics é opt-in via `onEvent` no site hospedeiro.
- **Modo aviso:** catálogo ausente/vazio/inválido mostra um aviso honesto em vez de simular respostas.

## Documentação

- [Guia completo](docs/CHATBOOK.md) — instalação, configuração, personalização e publicação.
- [ADRs](docs/adr/) — decisões de arquitetura.

## Licença

MIT
