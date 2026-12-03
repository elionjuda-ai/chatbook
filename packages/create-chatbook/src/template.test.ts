import { describe, expect, it } from 'vitest'
import {
  createAstroTemplate,
  createNextTemplate,
  createTemplate,
  createViteTemplate,
  FRAMEWORK_OPTIONS,
  toSafePackageName,
} from './template'

describe('toSafePackageName', () => {
  it('normaliza espaços para hífens e minúsculas', () => {
    expect(toSafePackageName('Meu Projeto Novo')).toBe('meu-projeto-novo')
  })

  it('remove caracteres inválidos para nome de pacote', () => {
    expect(toSafePackageName('casa@28!')).toBe('casa28')
    // ã não é ASCII-safe → removido (j-o-ã-o vira joo)
    expect(toSafePackageName('site do joão')).toBe('site-do-joo')
  })

  it('remove hífens/pontos das pontas', () => {
    expect(toSafePackageName('-projeto-')).toBe('projeto')
    expect(toSafePackageName('.meu.site.')).toBe('meu.site')
  })

  it('entrada vazia volta para o fallback', () => {
    expect(toSafePackageName('')).toBe('meu-projeto')
    expect(toSafePackageName('   ')).toBe('meu-projeto')
    expect(toSafePackageName('!!!')).toBe('meu-projeto')
  })
})

/** Cada template precisa compilar como projeto: JSON válido, arquivos-chave presentes. */
function expectTemplateShape(files: Record<string, string>, framework: string): void {
  expect(Object.keys(files)).toContain('package.json')
  expect(Object.keys(files)).toContain('tsconfig.json')
  expect(Object.keys(files)).toContain('public/catalog.json')
  expect(Object.keys(files)).toContain('README.md')
  expect(Object.keys(files)).toContain('.gitignore')

  // package.json válido com a dependência do widget
  const pkg = JSON.parse(files['package.json']!) as {
    dependencies: Record<string, string>
    name: string
  }
  expect(pkg.dependencies['@chatbook/react']).toBe('^0.1.0')
  expect(pkg.name.length).toBeGreaterThan(0)

  // catálogo vazio publicado por padrão (widget entra em modo aviso)
  expect(JSON.parse(files['public/catalog.json']!)).toEqual([])

  // README menciona o painel de config
  expect(files['README.md']).toContain('@chatbook/config')

  // marcação do framework no conteúdo
  if (framework === 'vite') {
    expect(Object.keys(files)).toContain('src/App.tsx')
    expect(files['src/App.tsx']).toContain('ChatWidget')
  }
  if (framework === 'next') {
    expect(Object.keys(files)).toContain('app/page.tsx')
    expect(files['app/page.tsx']).toContain('ChatWidget')
  }
  if (framework === 'astro') {
    expect(Object.keys(files)).toContain('src/pages/index.astro')
    expect(files['src/components/ChatbookWidget.tsx']).toContain('ChatWidget')
  }
}

describe('templates', () => {
  it('vite: todos os arquivos do projeto mínimo', () => {
    const files = createViteTemplate('meu-site')
    expectTemplateShape(files, 'vite')
    expect(files['index.html']).toContain('<div id="root">')
    expect(files['vite.config.ts']).toContain('@vitejs/plugin-react')
  })

  it('next: app router com layout importando o CSS do widget', () => {
    const files = createNextTemplate('site-next')
    expectTemplateShape(files, 'next')
    expect(files['app/layout.tsx']).toContain('@chatbook/react/styles.css')
    expect(files['next.config.mjs']).toContain('transpilePackages')
  })

  it('astro: ilha React client:only', () => {
    const files = createAstroTemplate('site-astro')
    expectTemplateShape(files, 'astro')
    expect(files['src/pages/index.astro']).toContain('client:only="react"')
  })

  it('createTemplate despacha por framework', () => {
    expect(createTemplate('vite', 'a')).toEqual(createViteTemplate('a'))
    expect(createTemplate('next', 'a')).toEqual(createNextTemplate('a'))
    expect(createTemplate('astro', 'a')).toEqual(createAstroTemplate('a'))
  })

  it('FRAMEWORK_OPTIONS cobre os três frameworks', () => {
    expect(FRAMEWORK_OPTIONS.map((o) => o.value)).toEqual(['vite', 'next', 'astro'])
  })

  it('nenhum template expõe segredos ou números internos além do default documentado', () => {
    for (const framework of ['vite', 'next', 'astro'] as const) {
      const files = createTemplate(framework, 'qualquer')
      for (const [path, content] of Object.entries(files)) {
        expect(content, path).not.toMatch(/api[_-]?key|secret|password/i)
      }
    }
  })
})
