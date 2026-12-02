import React from 'react';
import { useEffect, useRef, useState } from 'react';
import { AccountDetails } from '../../services/payablesService';
import { formatDateString } from '../../utils/date';
import { formatCurrency } from '../../utils/formatter';
import styles from '../../styles/payables.module.css';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import Button from '@/components/common/Button';
import DeleteIcon from '@mui/icons-material/Delete';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import ClearAllIcon from '@mui/icons-material/ClearAll';
import { getPayableStatusTooltip } from '../../utils/payables';

interface PayablesFilterPanelProps {
  distributorFilter: string;
  setDistributorFilter: (value: string) => void;
  distributorOptions?: string[];
  statusFilter: 'Todos' | 'Pendente' | 'Pago';
  setStatusFilter: (value: 'Todos' | 'Pendente' | 'Pago') => void;
  dueDateFromFilter: string;
  setDueDateFromFilter: (value: string) => void;
  dueDateToFilter: string;
  setDueDateToFilter: (value: string) => void;
  today: string;
  filteredAccounts: AccountDetails[];
  handleView: (account: AccountDetails) => void;
  handleDelete: (id: string) => void;
  canWrite?: boolean;
  handleStartPayment: (account: AccountDetails) => void;
  onClearFilters: () => void;
}

const PayablesFilterPanel: React.FC<PayablesFilterPanelProps> = ({
  distributorFilter,
  setDistributorFilter,
  distributorOptions = [],
  statusFilter,
  setStatusFilter,
  dueDateFromFilter,
  setDueDateFromFilter,
  dueDateToFilter,
  setDueDateToFilter,
  filteredAccounts,
  handleView,
  handleDelete,
  canWrite = true,
  handleStartPayment,
  onClearFilters,
}) => {

  // Estado para o diálogo
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [distributorOptionsOpen, setDistributorOptionsOpen] = useState(false);
  const distributorComboboxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!distributorComboboxRef.current?.contains(event.target as Node)) {
        setDistributorOptionsOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  const openConfirm = (id: string) => {
    setSelectedId(id);
    setConfirmOpen(true);
  };

  const filteredDistributorOptions = distributorOptions.filter((option) =>
    option.toLowerCase().includes(distributorFilter.trim().toLowerCase())
  );

  return (
    <div className={styles.contasFilterPanel}>
      <div className={styles.panelHeader}>
        <h2>Detalhe</h2>
        <div className={styles.filterChipActions}>
          <span className={styles.statusChip}>Filtro</span>
          <Button type="button" variant="outline" size="sm" onClick={onClearFilters} leftIcon={<ClearAllIcon />} aria-label="Limpar filtros" title="Limpar filtros">
            Limpar filtros
          </Button>
        </div>
      </div>

      <div className={styles.detailTableWrapper}>
        <div className={styles.filterBar}>
          <div>
            <label>
              Buscar em contas
              <div className={styles.filterCombobox} ref={distributorComboboxRef}>
                <input
                  type="text"
                  placeholder="Distribuidora, valor, documento..."
                  value={distributorFilter}
                  onFocus={() => setDistributorOptionsOpen(true)}
                  onChange={(e) => {
                    setDistributorFilter(e.target.value);
                    setDistributorOptionsOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setDistributorOptionsOpen(false);
                  }}
                />
                {distributorOptionsOpen && filteredDistributorOptions.length > 0 ? (
                  <ul className={styles.filterComboboxList} role="listbox">
                    {filteredDistributorOptions.map((option) => (
                      <li
                        key={option}
                        role="option"
                        aria-selected={distributorFilter === option}
                        className={styles.filterComboboxOption}
                        onMouseDown={(event) => {
                          event.preventDefault();
                          setDistributorFilter(option);
                          setDistributorOptionsOpen(false);
                        }}
                      >
                        {option}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </label>
          </div>
          <div>
            <label>
              Vencimento de
              <input
                type="date"
                value={dueDateFromFilter}
                onChange={(e) => setDueDateFromFilter(e.target.value)}
              />
            </label>
          </div>
          <div>
            <label>
              até
              <input
                type="date"
                value={dueDateToFilter}
                onChange={(e) => setDueDateToFilter(e.target.value)}
              />
            </label>
          </div>
          <div>
            <label>
              Status
              <select className={styles.statusSelect} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'Todos' | 'Pendente' | 'Pago')}>
                <option value="Todos">Todos</option>
                <option value="Pendente">Pendente</option>
                <option value="Pago">Pago</option>
              </select>
            </label>
          </div>
        </div>

        <h3>Contas do mês</h3>
        <table className={styles.detailTable}>
          <thead>
            <tr>
              <th>Distribuidora</th>
              <th>Valor</th>
              <th>Vencimento</th>
              <th>Documento</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {filteredAccounts.map((account) => {
              const statusTooltip = getPayableStatusTooltip(account);
              return (
              <tr
                key={account.id}
                className={styles.clickableRow}
                tabIndex={0}
                role="button"
                aria-label={`Abrir detalhes de ${account.supplierName}`}
                onClick={() => handleView(account)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    handleView(account);
                  }
                }}
              >
                <td>{account.supplierName}</td>
                <td>R$ {formatCurrency(account.amount, 2)}</td>
                <td>{formatDateString(account.dueDate, 'DD/MM/YYYY')}</td>
                <td>{account.document}</td>
                <td>
                  <span
                    className={`${styles.status} ${styles[account.status === 'Pago' ? 'pago' : 'pendente']} status`}
                    data-observacoes={statusTooltip}
                    title={statusTooltip}
                    aria-label={`Status: ${account.status}${statusTooltip === account.status ? '' : `. ${statusTooltip}`}`}
                    tabIndex={0}
                  >
                    <span className="text-responsive">
                      {account.status}
                    </span>
                    <span className="icon-responsive">
                      {account.status === 'Pago' ? (
                        <CheckCircleIcon />
                      ) : account.status === 'Pendente' ? (
                        <HighlightOffIcon />
                      ) : (
                        <CancelIcon />
                      )}
                    </span>
                  </span>
                </td>
                <td className={styles.actionsCell} onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()}>
                  {canWrite && (
                    <Button type="button" variant="danger" size="sm" onClick={() => openConfirm(account.id)} leftIcon={<DeleteIcon />}>
                      Excluir
                    </Button>
                  )}
                  {canWrite && account.status === 'Pendente' ? (
                    <Button
                      type="button"
                      variant="success"
                      size="sm"
                      onClick={() => handleStartPayment(account)}
                      leftIcon={<MonetizationOnIcon />}
                    >
                      Pagar
                    </Button>
                  ) : null}
                </td>
              </tr>
              );
            })}
            {filteredAccounts.length === 0 ? (
              <tr>
                <td colSpan={6} className={styles.emptyRow}>
                  Nenhuma conta encontrada para o período selecionado.
                </td>
              </tr>
            ) : null}
          </tbody>
          </table>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirmar exclusão"
        message="Tem certeza que deseja excluir esta conta?"
        confirmText="Excluir"
        cancelText="Cancelar"
        onConfirm={() => {
          if (selectedId !== null) {
            handleDelete(selectedId);
          }
          setConfirmOpen(false);
        }}
        onCancel={() => setConfirmOpen(false)}
      />
</div>
  );
};

export default PayablesFilterPanel;

