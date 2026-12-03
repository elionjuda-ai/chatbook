# 0002 — Catálogo público por allowlist estrita

Data: 2026-12-02 · Status: Aceito

## Contexto

O banco de dados da hospedagem contém dados sensíveis (financeiro, histórico de hóspedes, margens). O widget consome um arquivo estático (`catalog.json`), então o que entra nesse arquivo precisa ser controlado explicitamente — uma conversão por "remover campos proibidos" tende a vazar quando a base ganha colunas novas.

## Decisão

`buildPublicCatalog` usa **allowlist**: só copia campos explicitamente aprovados (nome, slug, localização, descrições, capacidade, amenities, imagens, preços públicos, datas, WhatsApp, ativo). Tudo que não está na lista não existe no JSON público — inclusive campos futuros da base interna.

`parsePublicCatalog` (leitura) exige os obrigatórios (`name`, `slug`, `whatsappNumber`, `availableDates[]`, `unavailableDates[]`, `active: true`) e descarta o resto, tornando o formato à prova de JSON parcialmente quebrado.

## Consequências

- ✅ Vazamento por esquecimento é estruturalmente impossível.
- ✅ JSON público estável mesmo quando a base interna muda.
- ⚠️ Novo campo público exige mudança no core (intencional: é uma decisão de produto).
- ⚠️ Itens inválidos são descartados silenciosamente na leitura — o painel de config surface o número de descartes para evitar surpresas.
