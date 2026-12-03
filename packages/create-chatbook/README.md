# create-chatbook

Scaffolder do Chatbook:

```bash
npx create-chatbook meu-site
```

## O que ele faz

1. Pergunta **nome do projeto** e **framework** (Vite + React, Next.js App Router ou Astro com ilha React).
2. Pergunta se deve rodar `npm install` e inicializar git com commit inicial.
3. Cria o projeto mínimo com o `ChatWidget` montado, `public/catalog.json` vazio e README com os próximos passos.

## Depois de criar

```bash
cd meu-site
npm run dev
```

Sem catálogo publicado o widget fica em **modo aviso** (nunca inventa dados). Para gerar o catálogo:

```bash
npx @chatbook/config
# importe o JSON dos imóveis → baixe catalog.json → cole em public/
```

## Templates

| Framework | Arquivo-chave | Notas |
| --- | --- | --- |
| Vite + React | `src/App.tsx` | SPA estática (recomendado). |
| Next.js | `app/page.tsx` | `transpilePackages: ['@chatbook/react']` no `next.config.mjs`. |
| Astro | `src/components/ChatbookWidget.tsx` | Ilha `client:only="react"` (o widget usa estado do browser). |

## Licença

MIT
