# `src/pages/api/payables/by-invoice.ts`

> Retorna somente as contas vinculadas a uma nota fiscal (por `invoiceId`).

## O que faz

- `GET ?id=<invoiceId>`: busca a nota da empresa, deriva o prefixo do número pelo `access_key` (`invoiceNumberFromAccessKey`) e lista as contas cujo `document` começa com esse prefixo + sufixo de sequência numérico (`/^[1-9]\d*$/`).
- Responde `200` com um array no formato de `AccountDetails` (`id`, `supplierName`, `amount`, `dueDate`, `document`, `status`, `bankNotes`, `paymentSource`, `createdAt`).
- Retorna `200 []` quando a nota não existe, não pertence à empresa ou não tem contas vinculadas (não distingue existência); `400` quando `id` está ausente ou não é um UUID; `500` genérico em falha interna.

## Relações

- **Usa:** `src/database/payablesRepository.ts` (`listPayablesByInvoice`); `src/utils/serverAuth.ts`.
- **Usado por:** `src/services/payablesService.ts` (`fetchAccountsByInvoice`); `src/components/payables/InvoiceDetailsModal.tsx`.

## Notas

- Requer sessão autenticada (`requireApiAuth`); não exige admin.
- Isolado por empresa via `company_id` do `AuthContext` (nota e contas), sem revelar dados de outro tenant.
- Evita baixar a tabela inteira de contas para montar os detalhes da nota.
- A busca por prefixo usa o índice `payables_company_id_document_idx` (`company_id, document text_pattern_ops`, migration 0036).
- Limitação conhecida (herdada da regra anterior): o prefixo é o `nNF` sem zeros à esquerda; números de nota que são prefixo de outro (ex.: `1` e `12`) tornam o vínculo ambíguo para documentos como `121`.
