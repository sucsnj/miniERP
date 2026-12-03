import React from 'react';
import { useQuery } from '@tanstack/react-query';
import AppModalShell from '@/components/common/AppModalShell';
import { Skeleton } from '@/components/common/Skeleton';
import { fetchInvoiceById, type InvoiceDetails } from '../../services/invoicesService';
import { fetchAccounts, type AccountDetails } from '../../services/payablesService';
import { invoiceNumberFromAccessKey, isPayableFromInvoice } from '../../utils/payables';
import { identityFromUser, tenantQueryKey } from '../../utils/queryKeys';
import { useAuth } from '../../contexts/AuthContext';
import { formatCurrency } from '../../utils/formatter';
import { formatDateString } from '../../utils/date';
import { LIVE_TENANT_QUERY_OPTIONS } from '../../utils/queryProfiles';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import styles from '../../styles/payables.module.css';

interface InvoiceDetailsModalProps {
  invoiceId: string | null;
  onClose: () => void;
}

const InvoiceDetailsModal: React.FC<InvoiceDetailsModalProps> = ({ invoiceId, onClose }) => {
  const { user } = useAuth();
  const identity = user ? identityFromUser(user) : null;
  const isOpen = Boolean(invoiceId);

  const invoiceQuery = useQuery<InvoiceDetails | null>({
    queryKey: identity && invoiceId
      ? tenantQueryKey(identity, 'invoices', 'detail', invoiceId)
      : ['invoices', 'detail', 'disabled', invoiceId],
    enabled: Boolean(identity && invoiceId),
    queryFn: () => fetchInvoiceById(invoiceId as string),
    ...LIVE_TENANT_QUERY_OPTIONS,
  });

  const accountsQuery = useQuery<AccountDetails[]>({
    queryKey: identity
      ? tenantQueryKey(identity, 'payables', 'all')
      : ['payables', 'disabled', 'all'],
    enabled: isOpen && Boolean(identity),
    queryFn: () => fetchAccounts(),
    ...LIVE_TENANT_QUERY_OPTIONS,
  });

  const invoice = invoiceQuery.data ?? null;
  const linkedAccounts = invoice
    ? (accountsQuery.data ?? [])
        .filter((account) => isPayableFromInvoice(account, invoice))
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    : [];

  const isLoading = isOpen && (invoiceQuery.isLoading || accountsQuery.isLoading);
  const isEmpty = !isLoading && !invoice;

  return (
    <AppModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="Detalhes da nota"
      titleId="invoice-details-modal-title"
      icon={<ReceiptLongIcon />}
      closeAriaLabel="Fechar detalhes da nota"
    >
      {isLoading ? (
        <div className={styles.accountDetails} aria-busy="true" aria-label="Carregando detalhes da nota">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className={styles.accountField}>
              <Skeleton variant="line" width={index % 2 === 0 ? '65%' : '55%'} height="12px" />
              <Skeleton variant="line" height="16px" />
            </div>
          ))}
        </div>
      ) : isEmpty ? (
        <p>Nota não encontrada.</p>
      ) : invoice ? (
        <>
          <div className={styles.accountDetails}>
            <div className={styles.accountField}>
              <span className={styles.accountFieldLabel}>Chave de acesso</span>
              <span className={styles.accountFieldValueDisabled}>{invoice.chave || '—'}</span>
            </div>
            <div className={styles.accountField}>
              <span className={styles.accountFieldLabel}>Data de importação</span>
              <span className={styles.accountFieldValueDisabled}>{formatDateString(invoice.createdAt, 'DD/MM/YYYY HH:mm') || '—'}</span>
            </div>
            <div className={styles.accountField}>
              <span className={styles.accountFieldLabel}>Data de emissão</span>
              <span className={styles.accountFieldValueDisabled}>{formatDateString(invoice.issueDate, 'DD/MM/YYYY HH:mm') || '—'}</span>
            </div>
            <div className={styles.accountField}>
              <span className={styles.accountFieldLabel}>Nome</span>
              <span className={styles.accountFieldValueDisabled}>{invoice.supplierName || '—'}</span>
            </div>
            <div className={styles.accountField}>
              <span className={styles.accountFieldLabel}>Número do documento</span>
              <span className={styles.accountFieldValueDisabled}>{invoiceNumberFromAccessKey(invoice.chave) || '—'}</span>
            </div>
            <div className={styles.accountField}>
              <span className={styles.accountFieldLabel}>Valor</span>
              <span className={styles.accountFieldValueDisabled}>R$ {formatCurrency(invoice.amount, 2)}</span>
            </div>
          </div>

          <div style={{ marginTop: '20px' }}>
            <h4 style={{ margin: '0 0 8px' }}>Contas desta nota</h4>
            {linkedAccounts.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--muted)' }}>Nenhuma conta encontrada para esta nota.</p>
            ) : (
              <div className={styles.detailTableWrapper}>
                <table className={styles.compactTable}>
                  <thead>
                    <tr>
                      <th>Valor</th>
                      <th>Vencimento</th>
                    </tr>
                  </thead>
                  <tbody>
                    {linkedAccounts.map((account) => (
                      <tr key={account.id}>
                        <td>R$ {formatCurrency(account.amount, 2)}</td>
                        <td>{formatDateString(account.dueDate, 'DD/MM/YYYY')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : null}
    </AppModalShell>
  );
};

export default InvoiceDetailsModal;
