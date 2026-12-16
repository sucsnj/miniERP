# `src/pages/api/notas.ts`

> REST de notas fiscais importadas: consulta, criação e exclusão.

## O que faz

- `GET`: por `id` (`400` se não for UUID; 404 se não existir), por `valor` (404 se não encontrar) ou por período (`ano` obrigatório + `mes` opcional). A resposta inclui `createdAt` (data de importação).
- `POST { distribuidora, chave, dataEmissao, valorNota }`: cria e responde `201 { id }`.
- `DELETE { id, deleteAccounts? }`: exclui e responde `200 { changes }`; `400` se `id` ausente ou não for UUID; com `deleteAccounts`, remove antes as contas vinculadas por `invoice_id`; demais métodos → `405` (`Allow: GET, POST, DELETE`).

## Relações

- **Usa:** `src/database/notasDb.ts`, `parseNumber` de `src/utils/number.ts`.
- **Usado por:** importação em `./contas/import.md` e `invoicesService` (via `summary/MonthNotes.tsx`).

## Notas

- Quirk: no GET por período, se o banco não tem nenhuma nota, retorna `200 []` mesmo havendo resultados no período.
- O GET por período usa o fuso do cookie `timezone` (fallback `America/Recife`) para montar o intervalo de `issue_date`, então a nota pertence ao mês do `dhEmi` no fuso escolhido.
- Não há `PUT`; correção é via exclusão/reimportação.
