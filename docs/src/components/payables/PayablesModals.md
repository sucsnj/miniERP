# `src/components/payables/PayablesModals.tsx`

> Modal de contas a pagar: detalhes read-only com edição inline por campo e status via dropdown.

## O que faz

- **Detalhes**: abre no padrão dos modais de carrinho/PIX e mostra Emissão (somente leitura, quando a conta vier de uma nota fiscal com data), Distribuidora, Valor, Vencimento, Documento, Status, local de pagamento e Banco/Observações.
- O modal controla um único campo ativo; ao clicar em outro campo, a edição anterior é cancelada automaticamente.
- "Valor" usa máscara monetária BRL (ISO 4217, pt-BR) na edição inline.
- Confirmação de um campo salva imediatamente (`onUpdateField`) e o pai atualiza o objeto `selectedAccount`.
- Status é um dropdown; `hover`/`focus` no status usa `getPayableStatusTooltip` para exibir as observações e o local de pagamento, quando preenchidos (ou `Pago`/`Pendente` quando ambos estão vazios). Escolher outro valor executa `onStatusChange`, tratando a conta como paga/pendente.
- O botão de pagar/cancelar não fica mais no rodapé; o rodapé mantém apenas "Fechar".

## Relações

- **Usa:** [AppModalShell](../common/AppModalShell.md), [InlineAccountField](./InlineAccountField.md), `AccountDetails`, `formatCurrency`, `formatDateString`, `payables.module.css`.
- **Usado por:** [Payables](../../pages/payables.md).

## Notas

- `Emissão` é exibida acima de Distribuidora apenas quando `selectedAccount.issueDate` está preenchido; é somente leitura (não entra na edição inline) e formatada em `DD/MM/YYYY`.
- `Local de pagamento` vira campo inline editável (`fieldId="paymentSource"`) apenas quando o status é `Pago` e o usuário pode escrever; em contas `Pendente`/somente leitura permanece como valor fixo ("Não informado" quando vazio).
- O modal não depende de formulário compartilhado: cada campo envia sua própria atualização.
- Edição de status desabilita durante a ação remota (`statusBusy`).
- Escolher `Pago` abre o fluxo de seleção do local de pagamento antes de confirmar.
