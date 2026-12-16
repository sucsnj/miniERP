# `src/pages/api/payables/by-invoice.ts`

> Retorna somente as contas vinculadas a uma nota fiscal (por `invoiceId`).

## O que faz

- `GET ?id=<invoiceId>`: lista as contas da empresa cujo `invoice_id` é igual ao `id` (vínculo explícito gravado na importação; migration 0037).
- Responde `200` com um array no formato de `AccountDetails` (`id`, `supplierName`, `amount`, `dueDate`, `document`, `status`, `bankNotes`, `paymentSource`, `createdAt`).
- Retorna `200 []` quando a nota não existe, não pertence à empresa ou não tem contas vinculadas (não distingue existência); `400` quando `id` está ausente ou não é um UUID; `500` genérico em falha interna.

## Relações

- **Usa:** `src/database/payablesRepository.ts` (`listPayablesByInvoice`); `src/utils/serverAuth.ts`.
- **Usado por:** `src/services/payablesService.ts` (`fetchAccountsByInvoice`); `src/components/payables/InvoiceDetailsModal.tsx`.

## Notas

- Requer sessão autenticada (`requireApiAuth`); não exige admin.
- Isolado por empresa via `company_id` do `AuthContext` (nota e contas), sem revelar dados de outro tenant.
- Evita baixar a tabela inteira de contas para montar os detalhes da nota.
- A consulta usa o índice `payables_company_id_invoice_id_idx` (`company_id, invoice_id`, migration 0037); `payables_company_id_document_idx` (migration 0036) permanece para o fallback de exclusão de contas legadas.
- Contas importadas antes da migration 0037 recebem `invoice_id` pelo backfill (prefixo mais longo + mesmo fornecedor em empate); contas sem vínculo não aparecem até serem backfilled ou reimportadas.
