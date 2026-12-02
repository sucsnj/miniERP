import type { AccountDetails } from '../services/payablesService';
import { formatCurrency } from './formatter';

export function getPayableStatusTooltip(account: Pick<AccountDetails, 'status' | 'bankNotes' | 'paymentSource'>): string {
  const details: string[] = [];
  const bankNotes = account.bankNotes?.trim();
  const paymentSource = account.paymentSource?.trim();

  if (bankNotes) details.push(`${bankNotes}`);
  if (paymentSource) details.push(`${paymentSource}`);

  return details.join(' · ') || account.status;
}

export function matchesPayableSearch(account: AccountDetails, query: string): boolean {
  const searchTerm = query.trim().toLocaleLowerCase('pt-BR');
  if (!searchTerm) return true;

  const formattedAmount = formatCurrency(account.amount, 2);
  const searchableFields = [
    account.supplierName,
    account.bankNotes ?? '',
    String(account.amount),
    formattedAmount,
    `R$ ${formattedAmount}`,
    account.document,
    account.status,
    account.paymentSource ?? '',
  ];

  return searchableFields.some((value) => value.toLocaleLowerCase('pt-BR').includes(searchTerm));
}
