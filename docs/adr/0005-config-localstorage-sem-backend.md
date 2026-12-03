# 0005 — Painel de configuração 100% client-side (localStorage)

Data: 2026-12-03 · Status: Aceito

## Contexto

O painel administra branding, handoff, sinônimos e catálogo. Um backend traria autenticação, hospedagem, e — o principal — um lugar onde dados dos imóveis ficariam armazenados, contradizendo a promessa de privacidade do projeto (ADR 0001) e multiplicando a superfície de ataque.

## Decisão

O `@chatbook/config` é uma SPA Vite **sem servidor**. Estado em `localStorage`:

- `chatbook.config.v1` — configuração validada por schema zod (`ChatbookConfigSchema`, versionado com `version: 1`);
- `chatbook.catalog.v1` — catálogo em edição (para preview e dashboard).

Os artefatos finais são exportados como download (`chatbook.config.json`, `catalog.json`) e publicados manualmente no site hospedeiro. O preview da página Aparência monta o **ChatWidget real** com CSS var override e catálogo servido por blob URL.

Fronteiras honestas registradas no painel: quem aplica o expediente é o site hospedeiro (o motor não consulta relógio de servidor); catálogos muito grandes não cabem bem em localStorage.

## Consequências

- ✅ Zero backend: pode rodar via `npx` em qualquer lugar, sem login.
- ✅ Nenhum dado do cliente sai do navegador.
- ⚠️ Config é por navegador/máquina — a "fonte da verdade" é o JSON exportado versionado no repo do site.
- ⚠️ Limite de ~5 MB do localStorage: catálogos grandes devem ser publicados direto em `public/` (o painel valida, não armazena de facto grandes volumes).
