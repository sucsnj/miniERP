# `src/components/summary/TotalsByDistributor.tsx`

> Lista de valores pendentes agrupados por distribuidora.

## O que faz

- Renderiza cada distribuidora em uma linha no mesmo padrão visual do card "Totais e contadores" (`summaryRow`): nome + badge com a quantidade à esquerda e valor pendente formatado à direita.
- Permite ordenar por nome (padrão) ou por valor.
- Estado vazio: "Sem pendências por distribuidora."

```ts
interface TotalsByDistributorProps {
  totalsByDistributor: Record<string, { amount: number; count: number }>;
}
```

## Relações

- **Usa:** `formatCurrency` (`src/utils/formatter.tsx`), `summary.module.css` (card e linhas) e `totalsByDistributor.module.css` (cabeçalho).
- **Usado por:** [Summary](./Summary.md).

## Notas

- Apresentacional; o agrupamento é feito no [Summary](./Summary.md).
