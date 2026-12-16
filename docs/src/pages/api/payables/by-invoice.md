# `src/pages/api/payables/by-invoice.ts`

> Retorna somente as contas vinculadas a uma nota fiscal (por `invoiceId`).

## O que faz

- `GET ?id=<invoiceId>`: busca a nota da empresa, deriva o prefixo do número pelo `access_key` (`invoiceNumberFromAccessKey`) e lista as contas cujo `document` começa com esse prefixo + sufixo de sequência numérico (`/^[1-9]\d*$/`).
- Responde `200` com um array no formato de `AccountDetails` (`id`, `supplierName`, `amount`, `dueDate`, `document`, `status`, `bankNotes`, `paymentSource`, `createdAt`).
- Retorna `200 []` quando a nota não existe ou não tem contas vinculadas; `400` sem `id`.

## Relações

- **Usa:** `src/database/payablesRepository.ts` (`listPayablesByInvoice`); `src/utils/serverAuth.ts`.
- **Usado por:** `src/services/payablesService.ts` (`fetchAccountsByInvoice`); `src/components/payables/InvoiceDetailsModal.tsx`.

## Notas

- Requer sessão autenticada (`requireApiAuth`); não exige admin.
- Isolado por empresa via `company_id` do `AuthContext`.
- Evita baixar a tabela inteira de contas para montar os detalhes da nota.
