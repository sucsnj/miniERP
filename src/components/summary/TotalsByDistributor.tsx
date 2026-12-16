import React, { useState } from 'react';
import { formatCurrency } from '../../utils/formatter';
import styles from '../../styles/totalsByDistributor.module.css';
import summaryStyles from '../../styles/summary.module.css';

interface TotalsByDistributorProps {
    totalsByDistributor: Record<string, { amount: number; count: number }>;
}

const TotalsByDistributor: React.FC<TotalsByDistributorProps> = ({ totalsByDistributor }) => {
    const [sort, setSort] = useState<'name' | 'value'>('name');

    const entries = Object.entries(totalsByDistributor).sort((a, b) => {
        if (sort === 'value') return b[1].amount - a[1].amount;
        return a[0].localeCompare(b[0], 'pt-BR');
    });

    return (
        <div className={summaryStyles.summaryCard}>
            <div className={styles.cardHeader}>
                <h3 style={{ margin: 0 }}>Totais por distribuidora</h3>
                <select value={sort} onChange={(e) => setSort(e.target.value as 'name' | 'value')} style={{ padding: '4px 8px', fontSize: '0.8rem', width: 'auto', minWidth: 'fit-content' }}>
                    <option value="name">Ordenar por nome</option>
                    <option value="value">Ordenar por valor</option>
                </select>
            </div>
            {entries.length === 0 ? (
                <p>Sem pendências por distribuidora.</p>
            ) : (
                <div style={{ overflowX: 'auto' }}>
                    <table>
                        <tbody>
                            {entries.map(([distributor, info]) => (
                                <tr key={distributor}>
                                    <td>
                                        <div className={summaryStyles.summaryRow}>
                                            <strong>{distributor}</strong>
                                            <span className="badge">{info.count}</span>
                                        </div>
                                    </td>
                                    <td style={{ textAlign: 'right', verticalAlign: 'top' }}>
                                        <div className={summaryStyles.summaryRow}>
                                            <span>R$ {formatCurrency(info.amount, 2)}</span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default TotalsByDistributor;
