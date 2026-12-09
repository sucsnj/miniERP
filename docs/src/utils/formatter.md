# `src/utils/formatter.tsx`

> Formatação e máscara de valores monetários (BRL, pt-BR, 2 casas decimais).

## O que faz

- `formatCurrency(value, decimals = 0)` formata no padrão `pt-BR` via `Intl.NumberFormat`.
- `formatCurrencyNumber(value, decimals = 0)` arredonda o número para as casas informadas.
- `formatBRLInput(value)` aplica máscara de digitação monetária (`1.234,56`) a partir dos dígitos informados.
- `formatBRLNumber(value)` formata número para string monetária BRL com 2 casas.

## Relações

- **Usado por:** `productPrice`, formulários de produto/serviço e campos de valor de contas a pagar.
