# 0004 — Monorepo com npm workspaces + Turborepo

Data: 2026-12-03 · Status: Aceito

## Contexto

Quatro pacotes publicáveis (`@chatbook/core`, `@chatbook/react`, `@chatbook/config`, `create-chatbook`) com dependência entre eles (react e config consomem core). Alternativas: pnpm workspaces (escolha original), npm workspaces, Lerna, Nx.

A máquina de desenvolvimento desta fase tem o pnpm quebrado. Mais importante que o problema local: o projeto será consumido por terceiros via npm, e o npm é o único gerenciador garantido em qualquer ambiente.

## Decisão

- **npm workspaces** como gerenciador oficial (`workspaces: ["packages/*"]`, `packageManager: npm@12.2.3`).
- **Turborepo** para orquestrar build/test/lint com cache — a dependência entre pacotes é resolvida pelo workspace (junctions em `node_modules`).
- `test` depende de `^build` no pipeline do turbo: os testes do react/config resolvem `@chatbook/core` via **dist**, então build anterior é obrigatório (rodar em paralelo causava falha intermitente).

## Consequências

- ✅ Sem ferramenta extra para contribuir (npm já está lá).
- ✅ Cache do turbo acelera CI e desenvolvimento local.
- ⚠️ Sem `pnpm-lock.yaml`/`yarn.lock` — reproducibilidade via `package-lock.json`.
- ⚠️ Links de workspace são junctions no Windows; excluir manualmente `node_modules` requer cuidado (`rimraf`/`npx rimraf` em vez de delplorer nativo em alguns casos).
