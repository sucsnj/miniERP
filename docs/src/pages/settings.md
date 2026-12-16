# `src/pages/settings.tsx`

> Página dedicada de configurações do aplicativo.

## O que faz

- Exibe o padrão da empresa (`company_settings`) e overrides locais por dispositivo.
- Cards usam masonry real via [`Masonry`](../components/common/Masonry.md) (colunas com altura independente até 4 colunas, sem colunas vazias à direita em zoom reduzido) e estilos de card em `src/utils/layout.ts`.
- Admin altera tema, fuso horário, histórico recente, foco automático/delay, zoom da interface, auto consolidação, ampliação dos campos, PIX e distribuidoras (admin-only).
- Card "Zoom da interface": override local por dispositivo entre 80% e 120% (passos de 5%), com opção "Padrão (100%)"; aplica `zoom` e `--ui-zoom` em `document.documentElement`.
- Card "Distribuidoras da importação XML": lista distribuidoras, aliases para `emit.xNome`, cria/edita/excluir distribuidoras. Cada item aceita múltiplas regras tipadas (`amount_adjustment` ou `name_override`); sem seed.
- Card "Locais e meios de pagamento": admins adicionam e removem as opções compartilhadas sugeridas ao pagar contas; valores digitados e confirmados são incluídos automaticamente.
- Ampliação dos campos é compartilhada por empresa (sem override local): Data, Valor e Observações podem ser ajustados individualmente em `1x` (padrão), `1.2x`, `1.5x`, `2x` ou `2.5x`.
- Se a migration `0026` ainda não tiver sido aplicada, a seção mostra alerta de indisponibilidade e os selects ficam desabilitados.
- Merchant visualiza os padrões da empresa e pode usar overrides locais (tema, fuso, recentes, foco/delay).
- Auto consolidação é um padrão compartilhado da empresa: ativa/desativa, escolhe o dia (1–28) do mês seguinte e o escopo (`all-previous` padrão: todos os meses anteriores com vendas, ou `previous-month`: somente o mês anterior).
- PIX da empresa é compartilhado, editável apenas por admin; merchant pode gerar QR, mas não alterar dados PIX.
- Ao salvar um formulário PIX completo, a página guarda/atualiza um preset compartilhado (`pix_presets`) por endpoint atômico, sem sobrescrever presets de outro admin.
- "Preenchimento rápido" usa um dropdown; ao lado dele há lixeira para excluir o preset selecionado. O preset selecionado é apenas preenchido no formulário e o PIX atual só muda ao clicar em Salvar PIX.
- Na lista de presets, exibe apelido + chave; quando não há apelido, mostra apenas a chave.
- Ao recarregar `/settings`, se o PIX vigente coincidir com um preset, a seleção e o campo "Apelido do preset" são restaurados; se não coincidir, o campo fica vazio.
- Cada preset tem botão de lixeira para excluí-lo compartilhadamente da empresa.
- "Limpar dados PIX" zera o PIX vigente e os campos do formulário explicitamente (inclui autofill do browser via `autoComplete="off"`), sem apagar presets.
- Exibe a versão atual do app (`APP_VERSION`) de forma discreta no rodapé da página.

## Relações

- **Usa:** `src/contexts/SettingsContext.tsx`, `src/services/settingsService.ts`, `src/contexts/ThemeContext.tsx`, `src/contexts/AuthContext.tsx`, `Masonry`, `DistributorSettings`, `src/utils/appVersion.ts`, componentes comuns de layout.
- **Acessada por:** link de configurações na [Nav](../components/common/Nav.md).

## Notas

- Novas funções de configuração serão adicionadas gradualmente nesta página.
