# 0001 — Motor determinístico, sem LLM e sem backend

Data: 2026-12-02 · Status: Aceito

## Contexto

O assistente atende visitantes de sites de aluguel por temporada. As perguntas são repetitivas e previsíveis (preço, disponibilidade, localização, comodidades). Alternativas consideradas:

1. LLM via API — respostas naturais, mas exige backend/chave, custo por mensagem, latência e risco de **inventar** preços ou disponibilidade.
2. Regras + catálogo JSON — respostas mais secas, mas previsíveis, gratuitas e sem servidor.

Em um contexto de reserva de imóveis, um preço inventado é prejuízo real.

## Decisão

Motor 100% determinístico: `classifyIntent` (regex normalizada) → `extractSlots` → `answer` a partir de um catálogo JSON estático. Sem chamadas de rede em runtime além do fetch do `catalog.json`. Quando o motor não sabe, ele admite e oferece handoff para o WhatsApp do anfitrião.

## Consequências

- ✅ Mesma pergunta + mesmo catálogo = mesma resposta (testável de ponta a ponta).
- ✅ Zero custo de infraestrutura e zero dados pessoais em trânsito.
- ✅ Roda em qualquer hospedagem estática.
- ⚠️ Respostas menos flexíveis; vocabulário fora dos padrões cai em `fallback` → handoff (mitigado por sinônimos extras, ADR 0006).
- ⚠️ Atualização de catálogo exige publicar novo `catalog.json` (mitigado pelo painel de config).
