import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { formatCurrency } from '../../utils/formatter';
import { formatMonthName, getCurrentYear, parseDate } from '../../utils/date';
import { capitalize } from '../../utils/captalize';
import { fetchAvailableYears } from '../../services/payablesService';
import { LIVE_TENANT_QUERY_OPTIONS } from '../../utils/queryProfiles';
import styles from '../../styles/monthlyConsolidation.module.css';
import { AccountDetails } from '../../services/payablesService';
import { readStoredNumber, writeStoredValue } from '../../utils/storage';

interface MonthlyConsolidationProps {
    accounts: AccountDetails[];
}

const STORAGE_KEY = 'monthlyConsolidationYear';

const MonthlyConsolidation: React.FC<MonthlyConsolidationProps> = ({ accounts }) => {
    const { data: availableYears = [] } = useQuery<number[]>({
        queryKey: ['payables', 'available-years'],
        queryFn: () => fetchAvailableYears(),
        ...LIVE_TENANT_QUERY_OPTIONS,
    });

    const years = availableYears.length > 0 ? availableYears : [getCurrentYear()];
    const [selectedYear, setSelectedYear] = useState<number>(() => readStoredNumber(STORAGE_KEY, getCurrentYear()));
    const effectiveYear = years.includes(selectedYear) ? selectedYear : years[0];

    const handleYearChange = (value: number) => {
        setSelectedYear(value);
        writeStoredValue(STORAGE_KEY, value);
    };

    const months = useMemo(() => {
        const filtered = accounts.filter((a) => {
            const y = parseInt(a.dueDate.slice(0, 4), 10);
            return y === effectiveYear;
        });
        return Array.from({ length: 12 }, (_, i) => {
            const monthIndex = i + 1;
            const accountsInMonth = filtered.filter((a) => {
                const d = parseDate(`${a.dueDate}T00:00:00`);
                return d.month() + 1 === monthIndex;
            });
            const paidAccounts = accountsInMonth.filter((a) => a.status === 'Pago');
            const pendingAccounts = accountsInMonth.filter((a) => a.status === 'Pendente');
            return {
                month: monthIndex,
                paid: paidAccounts.reduce((s, a) => s + a.amount, 0),
                pending: pendingAccounts.reduce((s, a) => s + a.amount, 0),
                paidCount: paidAccounts.length,
                pendingCount: pendingAccounts.length,
                totalCount: accountsInMonth.length,
            };
        });
    }, [accounts, effectiveYear]);

    return (
        <div>
            <div className={`${styles.summaryCard} ${styles.small}`}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <h3>Consolidação mensal</h3>
                    <select value={effectiveYear} onChange={(e) => handleYearChange(Number(e.target.value))} style={{ padding: '4px 8px', fontSize: '0.8rem', width: 'auto' }}>
                        {years.map((y) => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>
                <table className={`${styles.summaryTable}`}>
                    <thead>
                        <tr>
                            <th>Mês</th>
                            <th>Pago</th>
                            <th>Pendente</th>
                        </tr>
                    </thead>
                    <tbody>
                        {months.map((m) => (
                            <tr key={m.month}>
                                <td>
                                    {capitalize(formatMonthName(m.month))}
                                    <span className="badge" style={{ marginLeft: '6px' }} title={`${m.totalCount} conta(s) no mês`} aria-label={`${m.totalCount} contas no mês`}>
                                        {m.totalCount}
                                    </span>
                                </td>
                                <td>
                                    R$ {formatCurrency(m.paid, 2)}
                                    <span className="badge" style={{ marginLeft: '6px' }} title={`${m.paidCount} conta(s) paga(s)`} aria-label={`${m.paidCount} contas pagas`}>
                                        {m.paidCount}
                                    </span>
                                </td>
                                <td>
                                    R$ {formatCurrency(m.pending, 2)}
                                    <span className="badge" style={{ marginLeft: '6px' }} title={`${m.pendingCount} conta(s) pendente(s)`} aria-label={`${m.pendingCount} contas pendentes`}>
                                        {m.pendingCount}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default MonthlyConsolidation;