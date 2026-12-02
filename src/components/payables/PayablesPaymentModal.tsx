import React, { useRef } from 'react';
import AppModalShell from '@/components/common/AppModalShell';
import Button from '@/components/common/Button';
import type { AccountDetails } from '../../services/payablesService';
import styles from '../../styles/payables.module.css';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';

interface PaymentModalProps {
  account: AccountDetails | null;
  isOpen: boolean;
  paymentSource: string;
  paymentSourceOptions: string[];
  setPaymentSource: (value: string) => void;
  onClose: () => void;
  onConfirm: (paymentSource?: string) => void | Promise<void>;
}

const PayablesPaymentModal: React.FC<PaymentModalProps> = ({
  account,
  isOpen,
  paymentSource,
  paymentSourceOptions,
  setPaymentSource,
  onClose,
  onConfirm,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (
      event.key !== 'Enter'
      || event.nativeEvent.isComposing
      || !event.currentTarget.value.trim()
    ) return;

    window.requestAnimationFrame(() => {
      const selectedSource = inputRef.current?.value ?? paymentSource;
      setPaymentSource(selectedSource);
      void onConfirm(selectedSource);
    });
  };

  return (
    <AppModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="Meio de pagamento"
      titleId="payables-payment-modal-title"
      icon={<MonetizationOnIcon />}
      closeAriaLabel="Fechar meio de pagamento"
      initialFocusRef={inputRef}
      footerRight={(
        <>
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="button" variant="success" size="sm" onClick={() => void onConfirm()}>
            Confirmar pagamento
          </Button>
        </>
      )}
    >
      <label className={styles.paymentSourceField}>
        Local / meio / banco do pagamento
        <input
          ref={inputRef}
          className={styles.accountPaymentSource}
          list="payables-payment-source-options"
          maxLength={120}
          value={paymentSource}
          onChange={(event) => setPaymentSource(event.target.value)}
          onKeyDown={handleInputKeyDown}
          placeholder="Digite ou selecione; pode deixar vazio"
          aria-label={account ? `Local, meio ou banco do pagamento de ${account.supplierName}` : 'Local, meio ou banco do pagamento'}
        />
        <datalist id="payables-payment-source-options">
          {paymentSourceOptions.map((option) => <option key={option} value={option} />)}
        </datalist>
      </label>
    </AppModalShell>
  );
};

export default PayablesPaymentModal;
