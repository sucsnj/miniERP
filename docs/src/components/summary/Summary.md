# `src/components/summary/Summary.tsx`

> Painel de resumo financeiro de contas a pagar ("Resumo geral").

## O que faz

- Calcula totais pago/pendente/acumulado e contadores (pago/pendente/total) em `useMemo`.
- Gera os totais por distribuidora (pendentes) e a consolidação dos 12 meses.
- Renderiza [TotalsByDistributor](./TotalsByDistributor.md), [MonthlyConsolidation](./MonthlyConsolidation.md) e [MonthNotes](./MonthNotes.md).
- O card de totais exibe as linhas "Pago", "Pendente" e "Acumulado" (contador + valor).

```ts
interface SummaryProps {
  accountsYear: AccountDetails[]; year: number; month: number;
  setYear: (year: number) => void; setMonth: (month: number) => void;
}
```

## Relações

- **Usa:** `AccountDetails` (`src/services/payablesService.ts`), `formatCurrency` (`src/utils/formatter.tsx`), `parseDate` (`src/utils/date.ts`), `payables.module.css`, `summary.module.css`.
- **Usado por:** `../../pages/payables.md`.

## Notas

- A consolidação por mês usa `parseDate` sobre o `vencimento`.
