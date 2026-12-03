#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import * as prompts from '@clack/prompts'
import pc from 'picocolors'
// Extensão .js obrigatória em ESM (tsc mapeia ./template.js → template.ts)
import { createTemplate, FRAMEWORK_OPTIONS, toSafePackageName } from './template.js'
import type { Framework } from './template.js'

interface CliOptions {
  projectName: string
  framework: Framework
  install: boolean
  gitInit: boolean
}

function writeFiles(root: string, files: Record<string, string>): number {
  let count = 0
  for (const [relative, content] of Object.entries(files)) {
    const full = join(root, relative)
    mkdirSync(join(full, '..'), { recursive: true })
    writeFileSync(full, content, 'utf8')
    count += 1
  }
  return count
}

function run(command: string, args: string[], cwd: string): boolean {
  try {
    const result = spawnSync(command, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' })
    return result.status === 0
  } catch {
    return false
  }
}

async function collect(): Promise<CliOptions | null> {
  const projectName = await prompts.text({
    message: 'Nome do projeto?',
    placeholder: 'meu-site',
    validate: (value) => {
      if (!value || !value.trim()) return 'Informe um nome'
      if (existsSync(value.trim()) && existsSync(join(value.trim(), 'package.json'))) {
        return 'Já existe um projeto com esse nome (package.json encontrado)'
      }
      return undefined
    },
  })
  if (prompts.isCancel(projectName)) return null

  // @clack/prompts 0.7: o tipo condicional Option<Value> impede a inferência de
  // `Value` no select sob strict (sempre volta unknown). Tratamos como unknown
  // e estreitamos com isCancel + cast — o runtime é confiável.
  const selection: unknown = await prompts.select({
    message: 'Framework?',
    options: FRAMEWORK_OPTIONS,
  })
  if (prompts.isCancel(selection)) return null
  const framework = selection as Framework

  const install = await prompts.confirm({
    message: 'Instalar dependências agora (npm install)?',
    initialValue: true,
  })
  if (prompts.isCancel(install)) return null

  const gitInit = await prompts.confirm({
    message: 'Inicializar git e fazer o commit inicial?',
    initialValue: true,
  })
  if (prompts.isCancel(gitInit)) return null

  return { projectName: toSafePackageName(projectName), framework, install, gitInit }
}

async function main(): Promise<number> {
  prompts.intro(pc.bgCyan(' create-chatbook '))
  prompts.log.message(
    'Assistente determinístico para imóveis: catálogo público + WhatsApp, zero backend.',
  )

  const options = await collect()
  if (!options) {
    prompts.outro('Cancelado — nada foi criado.')
    return 0
  }

  const root = join(process.cwd(), options.projectName)
  const s = prompts.spinner()
  s.start('Criando arquivos…')
  const files = createTemplate(options.framework, options.projectName)
  const written = writeFiles(root, files)
  s.stop(`${written} arquivos criados em ${pc.cyan(options.projectName)}/`)

  if (options.install) {
    const s2 = prompts.spinner()
    s2.start('Instalando dependências (pode demorar)…')
    const ok = run('npm', ['install'], root)
    if (ok) s2.stop('Dependências instaladas.')
    else {
      s2.stop('npm install falhou — rode manualmente depois.')
      prompts.log.warn('npm install não concluiu. Rode "npm install" na pasta do projeto.')
    }
  } else {
    prompts.log.info('Pule o install — rode "npm install" quando quiser.')
  }

  if (options.gitInit) {
    const okGit = run('git', ['init'], root) && run('git', ['add', '.'], root)
    if (okGit) {
      run('git', ['-c', 'user.name=chatbook', '-c', 'user.email=chatbook@local', 'commit', '-m', 'chore: projeto inicial do create-chatbook'], root)
      prompts.log.step('Git inicializado com commit inicial.')
    } else {
      prompts.log.warn('Git não disponível — pulei o init.')
    }
  }

  prompts.note(
    [
      `cd ${options.projectName}`,
      'npm install        # se pulou o install',
      'npm run dev        # abre o site',
      '',
      'Depois:',
      '  npx @chatbook/config   # painel para gerar public/catalog.json',
      '',
      'O widget fica em modo aviso até o catálogo ser publicado — nunca',
      'mostra dados inventados. Veja o README do projeto.',
    ].join('\n'),
    'Próximos passos',
  )

  prompts.outro(pc.green('Pronto!'))
  return 0
}

main().then(
  (code) => process.exit(code),
  (error) => {
    prompts.log.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  },
)
