# 0006 — Sinônimos extras: padrão vence primeiro

Data: 2026-12-03 · Status: Aceito

## Contexto

O motor tem 8 intenções com regex padrão. Cada hospedagem tem vocabulário próprio ("chácara", "chalé", "casinha"). Precisávamos de customização sem abrir mão do comportamento previsível do motor — e sem que um sinônimo mal escrito desligue uma regra padrão testada.

Alternativas: usuários editam as regras padrão inteiras (poder de quebra alto) ou nenhum sinônimo (handoff demais).

## Decisão

`classifyIntent(input, extraRules?)` avalia as regras padrão primeiro; extras só são consultadas se **nenhuma** padrão casar. As extras vêm de `ExtraIntentRule { intent, pattern }` (fonte de regex validada por schema — regex inválida é rejeitada no config e ignorada silenciosamente em runtime, nunca derruba o motor). A intenção `fallback` não é editável.

## Consequências

- ✅ Comportamento padrão é estável entre versões e entre sites.
- ✅ Sinônimo ruim degrada para o comportamento sem ele — nunca para um bug.
- ✅ O painel mostra as regras padrão como referência + console de teste ao vivo.
- ⚠️ Um sinônimo não consegue *remover* um falso-positivo de padrão (limitação aceita: nesse caso, o caminho é abrir issue no core).
- 📝 Correção incidental: o padrão de agradecimento `\b(obrigad|brigad)\b` nunca casava com "obrigado/a" (sufixo fora do `\b`); corrigido para `\b(valeu|obrigad\w*|brigad\w*)\b`.
