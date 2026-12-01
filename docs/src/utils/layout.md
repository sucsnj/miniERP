# `src/utils/layout.ts`

> Primitivas inline de layout compartilhadas.

## O que faz

- `CARDS_GRID_STYLE`: grade responsiva compartilhada (`repeat(auto-fit, minmax(280px, 1fr))`).
- `MASONRY_CARD_STYLE`: estilo de card dentro do componente `Masonry` (`padding: 10px`, `width: 100%`, `marginBottom: 0`).
- `MASONRY_FORM_STYLE`: wrapper de formulário dentro do componente `Masonry`.

## Relações

- **Usado por:** `src/pages/settings.tsx`, `src/pages/admin.tsx`, `src/components/payables/DistributorSettings.tsx`.

## Notas

- As constantes retornam `CSSProperties` e são passadas diretamente em `style`.
- O posicionamento em colunas com altura variável agora é gerenciado pelo componente [`Masonry`](../components/common/Masonry.md).
