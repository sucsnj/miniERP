# `src/utils/payables.ts`

> Formata informações da conta para o tooltip de status.

## O que faz

- `getPayableStatusTooltip` combina observações e local/meio de pagamento quando preenchidos.
- Usa o status da conta como fallback quando não há detalhes.
- `matchesPayableSearch` pesquisa distribuidora, observações, valor em formato bruto ou exibido, documento, status e local/meio de pagamento.

## Relações

- **Usa:** `AccountDetails` (`src/services/payablesService.ts`).
- **Usado por:** página `payables` e componentes `payables/PayablesFilterPanel` e `payables/PayablesModals`.
