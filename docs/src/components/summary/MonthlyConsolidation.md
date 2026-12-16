# `src/components/summary/MonthlyConsolidation.tsx`

> Tabela de consolidação mensal (pago x pendente) com seleção de ano.

## O que faz

- Deriva 12 meses (pago/pendente) a partir das contas recebidas, filtrando pelo ano selecionado.
- Cada linha exibe badges com a quantidade de contas: total no mês (coluna Mês), pagas (coluna Pago) e pendentes (coluna Pendente), sempre respeitando o ano selecionado.
- Busca anos disponíveis (`/api/payables/years`) e usa o maior disponível quando a seleção não existe.
- Persiste o ano selecionado em `localStorage` (`monthlyConsolidationYear`).

```ts
interface MonthlyConsolidationProps {
  accounts: AccountDetails[];
}
```

## Relações

- **Usa:** React Query, `fetchAvailableYears` (`src/services/payablesService.ts`), `formatCurrency`, `formatMonthName`/`getCurrentYear`/`parseDate`, `capitalize`, `readStoredNumber`/`writeStoredValue`.
- **Usado por:** [Summary](./Summary.md).

## Notas

- A seleção é por componente (não compartilhada com o filtro de ano de "Notas do mês").
