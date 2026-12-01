# `src/pages/_document.tsx`

> Documento HTML customizado do Pages Router: define idioma e aplica tema e zoom antes da hidratação.

## O que faz

- Renderiza `Html`, `Head`, `Main` e `NextScript` (estrutura obrigatória do Next.js).
- Define `lang="pt-BR"` e `suppressHydrationWarning` no `<html>`.
- Injeta um script inline que lê `localStorage['themeMode']` (aplica `data-theme`) e `localStorage['uiZoom']` (aplica `zoom` e `--ui-zoom` quando entre 80 e 120 e diferente de 100) em `document.documentElement` antes da pintura, evitando flash de tema e salto de zoom.

## Relações

- **Usa:** `next/document`.
- **Usado por:** todas as páginas do Pages Router.
- **Complementa:** [Nav](../components/common/Nav.md), que altera o mesmo `data-theme` em runtime.

## Notas

- O script é somente leitura no servidor; não há handlers nem lógica de aplicação no `_document`.
- `themeMode = 'system'` remove `data-theme`; o CSS resolve o tema por `prefers-color-scheme`.
