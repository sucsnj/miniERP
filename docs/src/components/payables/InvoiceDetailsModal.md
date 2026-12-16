# `src/components/payables/InvoiceDetailsModal.tsx`

> Modal somente leitura "Detalhes da nota", carregado sob demanda com skeleton.

## O que faz

- Busca apenas a nota por `id` quando o modal abre e exibe skeleton enquanto ela carrega.
- As contas vinculadas vêm por prop (`accounts`), já carregadas pela página, e são filtradas em memória pelo vínculo com a nota.
- Mostra chave de acesso, data de importação (`createdAt`), data de emissão, nome, número do documento (derivado da chave) e valor.
- Lista as contas provenientes da nota (valor e vencimento), casando o prefixo do `document` + sufixo de sequência.
- Sem botões de ação: fecha pelo "x", clique fora ou Esc (padrão do [AppModalShell](../common/AppModalShell.md)).

```ts
interface InvoiceDetailsModalProps {
  invoiceId: string | null;
  accounts: AccountDetails[];
  onClose: () => void;
}
```

## Relações

- **Usa:** [AppModalShell](../common/AppModalShell.md), [Skeleton](../common/Skeleton.md), `fetchInvoiceById` (`src/services/invoicesService.ts`), `AccountDetails` (`src/services/payablesService.ts`), `isPayableFromInvoice`/`invoiceNumberFromAccessKey` (`src/utils/payables.ts`).
- **Usado por:** [MonthNotes](../summary/MonthNotes.md).

## Notas

- Não dispara `GET /api/payables` ao abrir: reutiliza as contas já carregadas por `usePayables` (`accountsYear`), evitando o refetch completo da tabela a cada abertura.
- O vínculo com a nota ignora o nome da distribuidora porque a regra `name_override` pode renomear a conta em relação ao emitente.
