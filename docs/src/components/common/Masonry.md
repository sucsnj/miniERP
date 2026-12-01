# `src/components/common/Masonry.tsx`

> Container masonry real em colunas de largura responsiva e altura independente.

## O que faz

- Distribui os filhos na coluna de menor altura acumulada (`minColumnWidth = 260`, `maxColumns = 4`, `gap = 12` por padrão).
- Observa redimensionamentos do container e dos cards via `ResizeObserver`, atualizando posições sem desmontar componentes filhos.
- Usa fluxo vertical simples quando cabe apenas 1 coluna e fallback em grid antes da medição inicial no cliente.

## Relações

- **Usa:** `src/styles/masonry.module.css`.
- **Usado por:** `src/pages/settings.tsx`.

## Notas

- Evita o problema do CSS Multi-column (`column-width`) em zoom reduzido (ex.: 80%), onde colunas extras ficavam vazias à direita.
