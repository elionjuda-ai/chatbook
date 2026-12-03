# @chatbook/config

Painel de configuração do Chatbook — SPA Vite que roda **100% no navegador** (localStorage). Serve para preparar os dois artefatos que o site hospedeiro consome:

- `chatbook.config.json` — branding, handoff (WhatsApp + expediente) e sinônimos de intenções.
- `catalog.json` — catálogo público de imóveis (allowlist), para a pasta `public/` do site.

## Uso

```bash
npx @chatbook/config   # abre http://localhost:5174
```

Ou no monorepo: `cd packages/config && npm run dev`.

## Páginas

| Página | O que faz |
| --- | --- |
| **Dashboard** | Estado atual (imóveis, sinônimos, expediente), exportação dos dois JSONs e snippet de integração. |
| **Catálogo** | Importa/valida o JSON de imóveis com `parsePublicCatalog` do core, mostra descartes e exporta `catalog.json`. |
| **Intenções** | Console de teste ao vivo (`classifyIntent`), referência das regras padrão e editor de sinônimos com validação de regex. |
| **Aparência** | Nome, cores (CSS vars) e textos, com **preview ao vivo do ChatWidget real** (catálogo em edição via blob URL). |
| **Atendimento** | WhatsApp padrão, expediente (horário + dias) e mensagem fora do expediente. |
| **Analytics** | Importa o JSON de eventos emitidos por `onEvent` no site e agrega (aberturas, perguntas, taxa de handoff, top perguntas). |

## Limites honestos

- Nada é enviado a servidores — a config vive no `localStorage` (`chatbook.config.v1`) e o catálogo em `chatbook.catalog.v1`.
- **Quem aplica o expediente é o site hospedeiro.** O painel gerencia os dados; o motor é determinístico e não consulta relógio de servidor.
- Catálogos grandes (>~5 MB) não cabem bem em localStorage — publique direto em `public/` e use a página Catálogo só para validar.

## Desenvolvimento

```bash
npm run dev       # porta 5174
npm run test      # vitest (schema, storage, events)
npm run build     # tsc -b && vite build
```

## Licença

MIT
