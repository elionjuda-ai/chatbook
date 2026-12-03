# @chatbook/react

Widget de chat pronto para sites de imóveis — launcher flutuante, painel com log determinístico, chips de resposta rápida e handoff para WhatsApp. Usa `@chatbook/core` por baixo; **zero backend**.

## Instalação

```bash
npm install @chatbook/react
```

## Uso

```tsx
import { ChatWidget } from '@chatbook/react'
import '@chatbook/react/styles.css'

export function App() {
  return (
    <ChatWidget
      brand="Assistente"
      defaultWhatsapp="5516997643663"
      propertyHref={(slug) => `/imovel/${slug}`}
      onEvent={(event) => console.log(event.type, event.text)}
    />
  )
}
```

O widget busca `/catalog.json` por padrão. Sem catálogo válido, entra em **modo aviso**.

## Props

| Prop | Tipo | Default | Descrição |
| --- | --- | --- | --- |
| `brand` | `string` | `'Assistente'` | Nome no cabeçalho. |
| `subtitle` | `string` | `'respostas automáticas'` | Subtítulo do cabeçalho. |
| `chips` | `string[]` | 4 chips padrão | Respostas rápidas. |
| `privacyNote` | `string` | texto padrão | Aviso de privacidade no topo do log. |
| `catalogUrl` | `string` | `'/catalog.json'` | Caminho do catálogo publicado. |
| `defaultWhatsapp` | `string` | — | Número usado quando o imóvel não tem o próprio. |
| `intentRules` | `ExtraIntentRule[]` | `[]` | Sinônimos extras por intenção (padrões vencem primeiro). |
| `propertyHref` | `(slug) => string` | — | Link interno do imóvel. Ausente = sem link. |
| `LinkComponent` | componente | `<a>` | Passe o `Link` do seu router. |
| `hiddenRoutes` | `(string \| RegExp)[]` | `['/admin', '/login']` | Rotas onde o widget não aparece. |
| `pathname` | `string` | `window.location.pathname` | Pathname atual (SSR/roteamento custom). |
| `launcherLabel` | `string` | `'Abrir assistente'` | Rótulo de acessibilidade do launcher. |
| `onEvent` | `(event) => void` | — | Eventos `open`, `close`, `send`, `chip`, `whatsapp`, `navigate`, `reset` (com `text?` e `at`). |

## Personalização com CSS variables

Todas as variáveis são prefixadas com `--chatbook-*` para não colidir com o site:

```css
:root {
  --chatbook-primary: #28312b;
  --chatbook-accent: #ad956f;
}
```

## Analytics do host

O widget não coleta nada. Para métricas, conecte `onEvent` ao que preferir e analise com o painel `@chatbook/config` (página Analytics importa o JSON de eventos).

## Licença

MIT
