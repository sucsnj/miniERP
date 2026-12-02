import type { AccountDetails } from '../services/payablesService';

export function getPayableStatusTooltip(account: Pick<AccountDetails, 'status' | 'bankNotes' | 'paymentSource'>): string {
  const details: string[] = [];
  const bankNotes = account.bankNotes?.trim();
  const paymentSource = account.paymentSource?.trim();

  if (bankNotes) details.push(`${bankNotes}`);
  if (paymentSource) details.push(`${paymentSource}`);

  return details.join(' · ') || account.status;
}
