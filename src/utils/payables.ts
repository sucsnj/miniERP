import type { AccountDetails } from '../services/payablesService';
import type { InvoiceDetails } from '../services/invoicesService';
import { formatCurrency } from './formatter';

export function invoiceNumberFromAccessKey(accessKey: string): string {
  if (!accessKey || accessKey.length < 34) return '';
  const parsed = parseInt(accessKey.substring(25, 34), 10);
  return Number.isNaN(parsed) ? '' : String(parsed);
}

export function isPayableFromInvoice(
  account: Pick<AccountDetails, 'document'>,
  invoice: Pick<InvoiceDetails, 'chave'>,
): boolean {
  const prefix = invoiceNumberFromAccessKey(invoice.chave);
  if (!prefix) return false;

  const document = account.document.trim();
  if (!document.startsWith(prefix)) return false;

  return /^[1-9]\d*$/.test(document.slice(prefix.length));
}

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
