# `src/utils/payables.ts`

> Helpers de apresentação e vínculo entre contas a pagar e notas fiscais.

## O que faz

- `getPayableStatusTooltip` combina observações e local de pagamento quando preenchidos; usa o status da conta como fallback.
- `matchesPayableSearch` pesquisa distribuidora, observações, valor em formato bruto ou exibido, documento, status e local de pagamento.
- `invoiceNumberFromAccessKey` extrai o número da NF de `access_key`.
- `isPayableFromInvoice` identifica contas da nota comparando o prefixo do `document` (número) + sufixo de sequência.

## Relações

- **Usa:** `AccountDetails` (`src/services/payablesService.ts`) e `InvoiceDetails` (`src/services/invoicesService.ts`).
- **Usado por:** página `payables`, componentes `payables/PayablesFilterPanel`, `payables/PayablesModals`, `payables/InvoiceDetailsModal` e `database/payablesRepository`.
