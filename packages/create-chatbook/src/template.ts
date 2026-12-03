/**
 * Templates do create-chatbook — funções puras (fáceis de testar).
 * Cada gerador devolve um mapa caminho → conteúdo do arquivo.
 */

export type TemplateFiles = Record<string, string>

export type Framework = 'vite' | 'next' | 'astro'

/** Nome seguro de pacote npm: minúsculas, sem espaços, sem caracteres inválidos. */
export function toSafePackageName(input: string): string {
  return (
    input
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-._~]/g, '')
      .replace(/^[-.]+|[-.]+$/g, '') || 'meu-projeto'
  )
}

export const FRAMEWORK_OPTIONS: Array<{ value: Framework; label: string; hint: string }> = [
  { value: 'vite', label: 'Vite + React', hint: 'SPA estática (recomendado)' },
  { value: 'next', label: 'Next.js', hint: 'App Router' },
  { value: 'astro', label: 'Astro', hint: 'site + ilha React' },
]

/** Vite + React: template mínimo com ChatWidget montado. */
export function createViteTemplate(projectName: string): TemplateFiles {
  return {
    'package.json': JSON.stringify(
      {
        name: projectName,
        private: true,
        version: '0.0.0',
        type: 'module',
        scripts: {
          dev: 'vite',
          build: 'tsc -b && vite build',
          preview: 'vite preview',
        },
        dependencies: {
          '@chatbook/react': '^0.1.0',
          react: '^19.3.1',
          'react-dom': '^19.3.1',
        },
        devDependencies: {
          '@types/react': '^19.3.3',
          '@types/react-dom': '^19.0.0',
          '@vitejs/plugin-react': '^4.3.4',
          typescript: '^5.3.3',
          vite: '^5.0.0',
        },
      },
      null,
      2,
    ),
    'tsconfig.json': JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          lib: ['ES2022', 'DOM', 'DOM.Iterable'],
          module: 'ESNext',
          moduleResolution: 'bundler',
          jsx: 'react-jsx',
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          forceConsistentCasingInFileNames: true,
          types: ['vite/client'],
        },
        include: ['src', 'vite.config.ts'],
      },
      null,
      2,
    ),
    'vite.config.ts': `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
`,
    'index.html': `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${projectName}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
    'src/main.tsx': `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
`,
    'src/App.tsx': `import { ChatWidget } from '@chatbook/react'
// O CSS do widget já vem com o pacote; a importação explícita garante a ordem.
import '@chatbook/react/styles.css'

export function App() {
  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: '2rem 1rem' }}>
      <h1>${projectName}</h1>
      <p>
        Site gerado pelo create-chatbook. Publique o catálogo (veja o README) e o
        assistente começa a responder sobre os imóveis.
      </p>

      <ChatWidget
        brand="Assistente"
        defaultWhatsapp="5516997643663"
        // Com rotas de imóvel, ligue o link interno:
        // propertyHref={(slug) => \`/imovel/\${slug}\`}
      />
    </main>
  )
}
`,
    'src/index.css': `body {
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  margin: 0;
  color: #23211d;
  background: #f6f5f2;
}
`,
    'public/catalog.json': `[]
`,
    'README.md': `# ${projectName}

Site com o assistente Chatbook (motor determinístico, zero backend).

## Passos

1. **Publique o catálogo** — rode o painel \`@chatbook/config\`, importe o JSON dos
   imóveis e baixe o \`catalog.json\` para a pasta \`public/\`:

   \`\`\`bash
   npx @chatbook/config
   \`\`\`

   Sem catálogo publicado, o widget mostra o modo aviso (nunca inventa dados).

2. **Configure o widget** — em \`src/App.tsx\`, ajuste \`brand\`, \`defaultWhatsapp\`
   e, se tiver páginas de imóvel, \`propertyHref\`.

3. **Desenvolva**

   \`\`\`bash
   npm install
   npm run dev
   \`\`\`

## Analytics

O widget aceita \`onEvent\` — conecte ao que preferir:

\`\`\`tsx
<ChatWidget onEvent={(event) => console.log(event.type, event.text)} />
\`\`\`

## Branding

Cores e textos são props/CSS variables (\`--chatbook-*\`). Veja a documentação do
\`@chatbook/react\`.
`,
    '.gitignore': `node_modules
dist
*.local
`,
  }
}

/** Next.js (App Router): template mínimo. */
export function createNextTemplate(projectName: string): TemplateFiles {
  return {
    'package.json': JSON.stringify(
      {
        name: projectName,
        private: true,
        version: '0.0.0',
        scripts: {
          dev: 'next dev',
          build: 'next build',
          start: 'next start',
        },
        dependencies: {
          '@chatbook/react': '^0.1.0',
          next: '^15.0.0',
          react: '^19.3.1',
          'react-dom': '^19.3.1',
        },
        devDependencies: {
          '@types/node': '^26.6.11',
          '@types/react': '^19.3.3',
          '@types/react-dom': '^19.0.0',
          typescript: '^5.3.3',
        },
      },
      null,
      2,
    ),
    'tsconfig.json': JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          lib: ['dom', 'dom.iterable', 'esnext'],
          module: 'esnext',
          moduleResolution: 'bundler',
          jsx: 'preserve',
          strict: true,
          noEmit: true,
          esModuleInterop: true,
          skipLibCheck: true,
          incremental: true,
        },
        include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts'],
        exclude: ['node_modules'],
      },
      null,
      2,
    ),
    'next.config.mjs': `/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@chatbook/react'],
}

export default nextConfig
`,
    'app/layout.tsx': `import type { ReactNode } from 'react'
import '@chatbook/react/styles.css'

export const metadata = { title: '${projectName}' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
`,
    'app/page.tsx': `import { ChatWidget } from '@chatbook/react'

export default function Home() {
  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: '2rem 1rem' }}>
      <h1>${projectName}</h1>
      <p>Assistente Chatbook montado abaixo. Publique o catálogo em public/… na raiz do app.</p>
      <ChatWidget brand="Assistente" defaultWhatsapp="5516997643663" />
    </main>
  )
}
`,
    'public/catalog.json': `[]
`,
    'README.md': `# ${projectName}

Site Next.js com o assistente Chatbook.

1. Publique o catálogo com \`npx @chatbook/config\` e salve em \`public/catalog.json\`.
2. Ajuste \`brand\` e \`defaultWhatsapp\` em \`app/page.tsx\`.
3. \`npm install\` e \`npm run dev\`.
`,
    '.gitignore': `node_modules
.next
out
*.local
`,
  }
}

/** Astro: template mínimo com ilha React client:only. */
export function createAstroTemplate(projectName: string): TemplateFiles {
  const widgetTsx = `import { ChatWidget } from '@chatbook/react'

export function ChatbookWidget() {
  return (
    <ChatWidget brand="Assistente" defaultWhatsapp="5516997643663" />
  )
}
`
  return {
    'package.json': JSON.stringify(
      {
        name: projectName,
        private: true,
        version: '0.0.0',
        type: 'module',
        scripts: {
          dev: 'astro dev',
          build: 'astro build',
          preview: 'astro preview',
        },
        dependencies: {
          '@astrojs/react': '^4.0.0',
          '@chatbook/react': '^0.1.0',
          astro: '^5.0.0',
          react: '^19.3.1',
          'react-dom': '^19.3.1',
        },
        devDependencies: {
          '@types/react': '^19.3.3',
          '@types/react-dom': '^19.0.0',
          typescript: '^5.3.3',
        },
      },
      null,
      2,
    ),
    'tsconfig.json': JSON.stringify(
      {
        compilerOptions: {
          jsx: 'react-jsx',
          jsxImportSource: 'react',
          strict: true,
          skipLibCheck: true,
        },
        include: ['src', 'astro.config.mjs'],
      },
      null,
      2,
    ),
    'astro.config.mjs': `import { defineConfig } from 'astro/config'
import react from '@astrojs/react'

export default defineConfig({
  integrations: [react()],
})
`,
    'src/pages/index.astro': `---
import { ChatbookWidget } from '../components/ChatbookWidget'
---
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${projectName}</title>
  </head>
  <body>
    <main style="max-width: 720px; margin: 0 auto; padding: 2rem 1rem;">
      <h1>${projectName}</h1>
      <p>Assistente Chatbook (ilha React client-side).</p>
    </main>
    <ChatbookWidget client:only="react" />
  </body>
</html>
`,
    'src/components/ChatbookWidget.tsx': widgetTsx,
    'public/catalog.json': `[]
`,
    'README.md': `# ${projectName}

Site Astro com o assistente Chatbook (ilha React client:only — o widget precisa
do browser para o estado).

1. Publique o catálogo com \`npx @chatbook/config\` e salve em \`public/catalog.json\`.
2. Ajuste \`brand\` e \`defaultWhatsapp\` em \`src/components/ChatbookWidget.tsx\`.
3. \`npm install\` e \`npm run dev\`.
`,
    '.gitignore': `node_modules
dist
.astro
`,
  }
}

export function createTemplate(framework: Framework, projectName: string): TemplateFiles {
  switch (framework) {
    case 'vite':
      return createViteTemplate(projectName)
    case 'next':
      return createNextTemplate(projectName)
    case 'astro':
      return createAstroTemplate(projectName)
  }
}
