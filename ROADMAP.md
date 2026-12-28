# Roadmap container-web

> Vivo. Atualiza conforme as fases andam.

| Fase | Tema | Status |
|---|---|---|
| 0 | Limpeza (4 sub-passos) | ✅ Concluída |
| 0.5 | Corte de models órfãos + Corretor | ✅ Concluída |
| 1 | Logs padronizados (Pino) + Prometheus/Grafana | ✅ Concluída |
| 2 | RBAC definido + tela de gestão | ✅ Concluída |
| 3 | i18n (PT-BR / EN / ES / ZH) com persistência (BD + localStorage) | ✅ Concluída |
| 4 | Design System / Atomic pragmático (Tailwind + Radix) | ✅ Concluída |
| 5 | Tela de auditoria / log de ações | ✅ Concluída |
| 6 | Testes (Jest unit no back + Playwright e2e no front) | ✅ Concluída |
| 7 | **Refatoração do cálculo de averbação** — usar `taxaBaseSeguro` da seguradora (zona protegida, requer aprovação detalhada antes) | ✅ Concluída |
| 8 | Preview de prêmio no wizard (débito Fase 7) | ✅ Concluída |

## Fase 7 (cálculo) — escopo conhecido

- Adicionar `taxaBaseSeguro` (Decimal) ao model `Seguradora` (e talvez `valorMinimoSeguro`/`valorMaximoSeguro` se aplicável)
- Reavaliar o que sobra do model `ParametrosSeguro` (hoje guarda taxas avulsas) — possivelmente vira detalhe da seguradora ou some
- Reescrever `calcularPremioComercial` em `src/services/averbacao.service.js` pra usar a taxa da seguradora vinculada à apólice — sem campos de comissão
- Front: form de seguradora ganha campo de taxa; PDF de averbação reflete a nova fórmula
- Justifica vir depois dos testes (Fase 6) pra ter rede de segurança no fluxo de averbação

## Zona protegida (requer aprovação cirúrgica)

Qualquer mudança nas tabelas/services/rotas abaixo precisa de aval explícito antes:
- `Averbacoes`, `AverbacaoContainer`
- `CeContainer`, `ContainerTrip`
- `Apolice`, `ParametrosSeguro`
- `averbacao.service.js`, `averbacao.routes.js`, `averbacao.controller.js`
