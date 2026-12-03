# `src/components/payables/PayablesPaymentModal.tsx`

> Modal para selecionar o local de pagamento usado e confirmar pagamento de uma conta.

## O que faz

- Recebe a conta, as opções cadastradas e o valor selecionado.
- Campo de texto com sugestões em dropdown; aceita valor novo ou vazio.
- Rodapé com "Cancelar" e "Confirmar pagamento".
- Abre com o campo focado; Enter confirma somente quando há texto preenchido, após aplicar a seleção do dropdown. Vazio, Enter mantém o comportamento padrão.

```ts
interface PaymentModalProps {
  account: AccountDetails | null;
  isOpen: boolean;
  paymentSource: string;
  paymentSourceOptions: string[];
  setPaymentSource: (value: string) => void;
  onClose: () => void;
  onConfirm: (paymentSource?: string) => void | Promise<void>;
}
```

## Relações

- **Usa:** [AppModalShell](../common/AppModalShell.md), `payables.module.css`, `AccountDetails`.
- **Usado por:** [Payables](../../pages/payables.md).

## Notas

- O backend registra o valor selecionado na conta e o adiciona à lista da empresa na mesma operação do pagamento.
- O pai também limpa `selectedAccount` no cancelar/confirmar; cancelar não reabre o modal de detalhes/edição.
