# `src/services/payablesService.ts`

> Cliente HTTP via `fetch` para o domínio de contas a pagar (endpoints internos `/api/payables*`).

## O que faz

- Expõe `AccountDetails` com campos de conta a pagar (vencimento `YYYY-MM-DD`, status `Pendente`/`Pago`, `paymentSource` e `issueDate` opcional da nota fiscal).
- Envia e recebe payloads tipados; `parseResponse<T>` lanca `Error` em `!response.ok` para as mutations usarem rollback.
- importações: `importAccountsFromXml` (legacy, 1ª via); `importPayablesXml` sem lançar erro em 409 — devolve `{ sucesso: false, code: 'DISTRIBUTOR_NOT_FOUND', xmlDistributorName, availableDistributors }` para UI completar.
- `fetchAccounts` mapeia a resposta para `AccountDetails` e lanca erro em falha.
- `fetchAccountsByInvoice(invoiceId)` consulta `/api/payables/by-invoice?id=` e retorna somente as contas vinculadas à nota.

## Relações

- **Usa:** [`/api/payables`](../pages/api/payables.md), [`/api/payables/by-invoice`](../pages/api/payables/by-invoice.md), [`/api/payables/import`](../pages/api/payables/import.md), [`payablesImport`](./payablesImport.md)
- **Usado por:** componentes/páginas de Contas a Pagar ([`docs/src/pages/payables.md`](../pages/payables.md))

## Notas

- `updateAccount(id, supplierName, amount, dueDate, document, bankNotes?, paymentSource?)` envia `PUT /api/payables`; `paymentSource` só é alterado pela API quando a conta está paga.
- `fetchAccounts(year, month?)` monta `URLSearchParams` e omite `month` quando não informado.
- A ação `pagar` envia `POST /api/payables` com `{action, id, paymentSource}`; `paymentSource` é opcional. Cancelar continua enviando `{action, id}`.
- Duplicidade `distribuidora+documento` é tratada pela API e retornada no JSON.