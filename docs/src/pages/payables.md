# `src/pages/payables.tsx`

> Gestão de contas a pagar (`/payables`): cadastro, pagamento, filtros, importação XML, backup, agenda e resumo.

## O que faz

- Cadastro deixa de ser inline: a ação "Nova Conta" abre `PayablesAccountModal`; "Importar XML" permanece na mesma barra de ações.
- O modal de detalhes faz edição inline por campo: apenas o campo clicado vira editável, com ícones de confirmar/cancelar; ao confirmar, `useUpdateAccount` salva imediatamente.
- Status é um dropdown (`Pendente`/`Pago`); escolher um valor dispara pagar/cancelar diretamente via `usePayAccount`/`useCancelPayment`; o botão de pagamento não fica mais no rodapé do modal.
- Detalhes/pagamento usam `PayablesModals`/`PayablesPaymentModal` no padrão `AppModalShell` (portal, header/body/footer, ESC/click-outside).
- Linhas das tabelas são clicáveis/accessíveis por teclado e abrem os detalhes; o botão "Ver" foi removido.
- O botão "Pagar" na tabela (e escolher `Pago` nos detalhes) abre `PayablesPaymentModal`; o usuário pode digitar, selecionar uma sugestão ou deixar vazio.
- Lista contas do mês e ano via `usePayables` (`useQuery`, tenant-scoped); filtros por busca textual (distribuidora, observações, valor, documento, status e local de pagamento), status e intervalo de vencimento. O dropdown da busca continua sugerindo somente distribuidoras cadastradas. Datas e status do filtro persistem em `localStorage` e não são atualizados automaticamente no dia seguinte.
- CRUD via `useCreateAccount`/`useUpdateAccount`/`useDeleteAccount` (optimistic update/rollback); valida `distribuidora`, `valor` (> 0), `vencimento` e `documento`.
- Paga (`usePayAccount`) e cancela pagamento (`useCancelPayment`); o local de pagamento fica registrado na conta e um valor novo entra na lista compartilhada da empresa após a confirmação. Cancelar o pagamento limpa esse campo.
- O botão "Importar XML" abre o seletor de arquivo; após escolher o XML, abre-se a janela de distribuidora (associação/criação quando não cadastrada, ou confirmação quando já cadastrada), onde também se escolhe `Importar Valores`, `Importar Itens` ou `Importar Ambos`, com `Importar Valores` pré-selecionado. O arquivo selecionado é reutilizado na importação de itens, sem novo seletor. Na opção `Ambos`, o preview dos itens é pré-carregado em paralelo à importação de valores; o modal de itens só aparece depois que os valores são importados, já carregado. Os modais do fluxo de importação não fecham por clique fora nem por Esc.
- Importa XML NF-e via `importPayablesXml`; se emitente não cadastrado, abre `MissingDistributorModal` e pede escolher distribuidora existente ou criar uma nova; ao confirmar, repete a importação no mesmo XML.
- Ao concluir a importação (`onImported`), invalida as queries de `invoices` do tenant (`isInvoicesMonthQuery`) para que "Notas do mês" no `Summary` reflita a nota imediatamente.
- Layout em duas colunas independentes (`contasColumn`): a coluna esquerda agrupa cabeçalho, painel de contas e `Summary`; a direita agrupa `Agenda`. O crescimento vertical da "Leitura de Contas" não empurra mais o card "Resumo geral".

## Relações

- **Usa:** `usePayables`, `usePayablesMutations`, `useAuth`, componentes `payables/*`; utils `validation`, `number`, `forms`, `shortcuts`, `date`.
- **Usado por:** consome `./api/contas.md`, `./api/contas/import.md` e `./api/contas/backup.md`.

## Notas

- `filteredAccounts`/`latestAccounts` (memo) derivam de `accountsYear`; Escape limpa o formulário.
- Duplicidade (distribuidora+documento) é rejeitada só na criação.
