# `src/components/payables/InvoiceDetailsModal.tsx`

> Modal somente leitura "Detalhes da nota", carregado sob demanda com skeleton.

## O que faz

- Busca a nota por `id` e as contas vinculadas em `GET /api/payables/by-invoice?id=<id>` quando o modal abre; exibe skeleton enquanto carrega.
- Mostra chave de acesso, data de importação (`createdAt`), data de emissão, nome, número do documento (derivado da chave) e valor.
- Lista as contas provenientes da nota (valor e vencimento), já filtradas no servidor pelo prefixo do `document` + sufixo de sequência.
- Sem botões de ação: fecha pelo "x", clique fora ou Esc (padrão do [AppModalShell](../common/AppModalShell.md)).

```ts
interface InvoiceDetailsModalProps {
  invoiceId: string | null;
  onClose: () => void;
}
```

## Relações

- **Usa:** [AppModalShell](../common/AppModalShell.md), [Skeleton](../common/Skeleton.md), `fetchInvoiceById` (`src/services/invoicesService.ts`), `fetchAccountsByInvoice`/`AccountDetails` (`src/services/payablesService.ts`), `invoiceNumberFromAccessKey` (`src/utils/payables.ts`).
- **Usado por:** [MonthNotes](../summary/MonthNotes.md).

## Notas

- A query de contas usa a chave tenant-scoped `payables/by-invoice/<invoiceId>` e consome somente as contas da nota (não baixa a tabela inteira).
- O vínculo com a nota ignora o nome da distribuidora porque a regra `name_override` pode renomear a conta em relação ao emitente.
