# `src/database/payablesRepository.ts`

> Repositório de contas a pagar (`payables`), notas fiscais (`invoices`) e histórico de busca da tabela de medicamentos (`medicine_search_history`) sobre o Supabase/Postgres.

## O que faz

- Usa o cliente Supabase server-side (`getSupabaseServerClient()`).
- Lista, cria, atualiza, exclui e paga/cancela contas a pagar (`payables`), com filtro por período.
- Registra `payment_source` na conta; `pay_payable_with_source` atualiza pagamento e lista de opções da empresa atomicamente. `updatePayable` também grava `payment_source` quando o campo é informado (edição inline de contas pagas).
- Lista, cria e exclui notas fiscais (`invoices`), busca por valor, soma por ano e filtro por período; `access_key` é único por empresa.
- `getInvoiceIssueDateForPayable` resolve a `issue_date` da nota de uma conta usando o vínculo `invoiceId` quando presente; sem vínculo, infere pelo prefixo de `document` (número, via `invoiceNumberFromAccessKey` de `src/utils/payables.ts`) + sufixo de sequência, priorizando o maior prefixo e a distribuidora correspondente.
- `listPayablesByInvoice(invoiceId, ctx)` lista as contas da empresa com `invoice_id = invoiceId` (vínculo explícito, migration 0037).
- `createPayable` aceita `invoiceId` opcional e grava `invoice_id`.
- `deletePayablesByInvoiceNote(invoiceId, ctx)` exclui somente as contas da empresa com `invoice_id = invoiceId` (sem fallback por prefixo, evitando apagar contas de outra nota).
- `linkPayableToInvoice(payableId, invoiceId, ctx)` vincula uma conta ainda sem `invoice_id` à nota indicada (usado ao reimportar XML cuja nota foi recriada).
- Gerencia histórico de busca de medicamentos: buscar, salvar (upsert + poda para 25), listar recentes e limpar.
- A partir da ADR 0013 Fase 3, as funções recebem `AuthContext` e filtram/escrevem por `company_id`.

## Relações

- **Usa:** `src/database/supabase.ts`, `src/utils/env.ts`
- **Usado por:** `src/pages/api/contas.ts`, `src/pages/api/contas/import.ts`, `src/pages/api/notas.ts`

## Notas

- IDs são `uuid` (strings); valores monetários usam `numeric(14,2)`.
- Status de conta: `PENDING`/`PAID`, mapeado para `Pendente`/`Pago` nas rotas.
- `Payable.invoiceId` (`invoice_id`, FK para `invoices(id)` com `on delete set null`) é o vínculo oficial conta → nota; `getInvoiceIssueDateForPayable` segue inferindo pelo prefixo de `document` para contas sem `invoice_id`.
- `issue_date` é `timestamptz`; `listInvoicesByPeriod`/`getInvoiceSumByYear` calculam o intervalo com `getPeriodRangeISO(year, month, timezone)` (fim exclusivo) para respeitar o fuso do app — ex.: 30/11 21:20 em UTC-03 pertence a novembro.
