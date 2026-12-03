# `src/pages/api/payables.ts`

> REST de contas a pagar: listagem por período, criação, pagamento/cancelamento, atualização e exclusão.

## O que faz

- `GET ?year=&month=`: sem `year`, retorna todas as contas; com `year`, filtra por período. Cada conta inclui `issueDate` quando o `document` corresponde a uma nota fiscal importada (número extraído de `invoices.access_key`); caso contrário, `issueDate` é omitido.
- `POST`: `action: 'pagar'|'cancelar'` (exige `id`; 404 se não existir) ou criação — `pagar` aceita `paymentSource` opcional (máximo 120 caracteres) e grava a conta/lista de opções atomicamente; criação valida `supplierName`, `amount` numérico, `dueDate` e `document`; rejeita duplicidade distribuidora+documento.
- `PUT`: atualiza (valida campos; 404 se não existir). Aceita `paymentSource` opcional (máx. 120 caracteres); alterá-lo exige que a conta esteja `PAID` (contas pendentes retornam 400 se o valor mudar).
- `DELETE { id }`: exclui; demais métodos → `405` (`Allow: GET, POST, PUT, DELETE`).

```ts
// POST criação
{ supplierName, amount: number, dueDate, document, bankNotes? }
// PUT atualização
{ id, supplierName, amount, dueDate, document, bankNotes?, paymentSource? }
// POST ação
{ action: 'pagar', id, paymentSource? }
{ action: 'cancelar', id }
```

## Relações

- **Usa:** `src/database/payablesRepository.ts`.
- **Usado por:** `src/services/payablesService.ts` e `../payables.md`.

## Notas

- Ações de pagamento usam `POST` + `action`, não sub-recursos.
- Duplicidade só é checada na criação (não no PUT).
