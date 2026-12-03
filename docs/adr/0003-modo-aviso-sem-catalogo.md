# 0003 — Modo aviso quando não há catálogo

Data: 2026-12-02 · Status: Aceito

## Contexto

O widget busca `/catalog.json`. O arquivo pode estar ausente (site novo), vazio (`[]`) ou inválido (JSON parcialmente quebrado). Opções:

1. Esconder o widget inteiro — o dono do site não percebe que a configuração está incompleta.
2. Simular respostas genéricas — viola a garantia de nunca inventar dados (ADR 0001).
3. Mostrar o widget em **modo aviso** — honesto e visível.

## Decisão

`useChatbook` trata catálogo ausente/vazio/inválido como *unavailable* e o widget mostra um aviso explícito ("catálogo em manutenção"-style, sem prometer nada), com o handoff para WhatsApp continuando disponível — um visitante sempre consegue falar com o anfitrião. O console recebe um warning para o desenvolvedor.

## Consequências

- ✅ Nunca há resposta inventada, nem em degradação.
- ✅ Estado mal configurado é visível para o dono do site.
- ✅ Handoff humano segue funcionando como rede de segurança.
- ⚠️ O modo aviso é um estado de produto, não um erro escondido — testes cobrem os três gatilhos (ausente, vazio, inválido).
