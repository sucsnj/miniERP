# `src/utils/payables.ts`

> Formata informações da conta para o tooltip de status.

## O que faz

- `getPayableStatusTooltip` combina observações e local/meio de pagamento quando preenchidos.
- Usa o status da conta como fallback quando não há detalhes.

## Relações

- **Usa:** `AccountDetails` (`src/services/payablesService.ts`).
- **Usado por:** componentes `payables/PayablesFilterPanel` e `payables/PayablesModals`.
