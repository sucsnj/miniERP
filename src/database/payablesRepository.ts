import { getSupabaseServerClient } from './supabase';
import type { AuthContext } from '../utils/serverAuth';
import { getPeriodRangeISO } from '../utils/date';

type SupabaseClient = ReturnType<typeof getSupabaseServerClient>;

function sb(): SupabaseClient {
  return getSupabaseServerClient();
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function toNumber(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
}

function toStringOrNull(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const text = String(value);
  return text === '' ? null : text;
}

export interface Payable {
  id: string;
  supplierName: string;
  amount: number;
  dueDate: string;
  document: string;
  status: 'PENDING' | 'PAID';
  bankNotes: string | null;
  paymentSource: string;
  paidAt: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface Invoice {
  id: string;
  supplierName: string;
  accessKey: string;
  issueDate: string;
  amount: number;
  createdAt: string;
}

export function invoiceNumberFromAccessKey(accessKey: string): string {
  if (!accessKey || accessKey.length < 34) return '';
  const parsed = parseInt(accessKey.substring(25, 34), 10);
  return Number.isNaN(parsed) ? '' : String(parsed);
}

export function getInvoiceIssueDateForPayable(
  payable: { supplierName: string; document: string },
  invoices: Invoice[],
): string | null {
  const document = payable.document.trim();
  if (!document) return null;

  const supplierKey = payable.supplierName.trim().toLowerCase();
  let best: Invoice | null = null;
  let bestPrefixLength = 0;
  let bestMatchesSupplier = false;

  for (const invoice of invoices) {
    const prefix = invoiceNumberFromAccessKey(invoice.accessKey);
    if (!prefix || !document.startsWith(prefix)) continue;

    const remainder = document.slice(prefix.length);
    if (!/^[1-9]\d*$/.test(remainder)) continue;

    const matchesSupplier = invoice.supplierName.trim().toLowerCase() === supplierKey;
    const isBetter =
      prefix.length > bestPrefixLength
      || (prefix.length === bestPrefixLength && matchesSupplier && !bestMatchesSupplier);

    if (isBetter) {
      best = invoice;
      bestPrefixLength = prefix.length;
      bestMatchesSupplier = matchesSupplier;
    }
  }

  return best && best.issueDate ? best.issueDate : null;
}

export interface MedicineSearchHistory {
  id: string;
  query: string;
  normalizedQuery: string;
  results: unknown[];
  resultCount: number;
  updatedAt: string;
}

// Payables
export async function listPayablesByPeriod(year: number, month: number | undefined, ctx: AuthContext): Promise<Payable[]> {
  const startDate = `${year}-${String(month ?? 1).padStart(2, '0')}-01`;
  const endDate = month
    ? new Date(year, month, 0).toISOString().slice(0, 10)
    : `${year}-12-31`;

  const { data, error } = await sb()
    .from('payables')
    .select('*')
    .eq('company_id', ctx.companyId)
    .gte('due_date', startDate)
    .lte('due_date', endDate)
    .order('due_date', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return asArray(data).map((row) => {
    const r = asRecord(row);
    return {
      id: String(r.id),
      supplierName: String(r.supplier_name ?? ''),
      amount: toNumber(r.amount),
      dueDate: String(r.due_date ?? ''),
      document: String(r.document ?? ''),
      status: String(r.status ?? 'PENDING').toUpperCase() === 'PAID' ? 'PAID' : 'PENDING',
      bankNotes: toStringOrNull(r.bank_notes),
      paymentSource: String(r.payment_source ?? ''),
      paidAt: toStringOrNull(r.paid_at),
      createdAt: String(r.created_at ?? ''),
      updatedAt: toStringOrNull(r.updated_at) ?? undefined,
    };
  });
}

export async function listAllPayables(ctx: AuthContext): Promise<Payable[]> {
  const { data, error } = await sb().from('payables').select('*').eq('company_id', ctx.companyId).order('due_date', { ascending: false }).order('created_at', { ascending: false });
  if (error) throw error;
  return asArray(data).map((row) => {
    const r = asRecord(row);
    return {
      id: String(r.id),
      supplierName: String(r.supplier_name ?? ''),
      amount: toNumber(r.amount),
      dueDate: String(r.due_date ?? ''),
      document: String(r.document ?? ''),
      status: String(r.status ?? 'PENDING').toUpperCase() === 'PAID' ? 'PAID' : 'PENDING',
      bankNotes: toStringOrNull(r.bank_notes),
      paymentSource: String(r.payment_source ?? ''),
      paidAt: toStringOrNull(r.paid_at),
      createdAt: String(r.created_at ?? ''),
      updatedAt: toStringOrNull(r.updated_at) ?? undefined,
    };
  });
}

export async function getPayableById(id: string, ctx: AuthContext): Promise<Payable | null> {
  const { data, error } = await sb().from('payables').select('*').eq('company_id', ctx.companyId).eq('id', id).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const r = asRecord(data);
  return {
    id: String(r.id),
    supplierName: String(r.supplier_name ?? ''),
    amount: toNumber(r.amount),
    dueDate: String(r.due_date ?? ''),
    document: String(r.document ?? ''),
    status: String(r.status ?? 'PENDING').toUpperCase() === 'PAID' ? 'PAID' : 'PENDING',
    bankNotes: toStringOrNull(r.bank_notes),
    paymentSource: String(r.payment_source ?? ''),
    paidAt: toStringOrNull(r.paid_at),
    createdAt: String(r.created_at ?? ''),
    updatedAt: toStringOrNull(r.updated_at) ?? undefined,
  };
}

export async function createPayable(input: {
  supplierName: string;
  amount: number;
  dueDate: string;
  document: string;
  bankNotes?: string | null;
}, ctx: AuthContext): Promise<string> {
  const { data, error } = await sb()
    .from('payables')
    .insert({
      company_id: ctx.companyId,
      supplier_name: input.supplierName,
      amount: input.amount,
      due_date: input.dueDate,
      document: input.document,
      bank_notes: input.bankNotes ?? null,
    })
    .select('id')
    .single();
  if (error) throw error;
  return String(asRecord(data).id);
}

export async function updatePayable(input: {
  id: string;
  supplierName: string;
  amount: number;
  dueDate: string;
  document: string;
  bankNotes?: string | null;
  paymentSource?: string;
}, ctx: AuthContext): Promise<void> {
  const { error } = await sb()
    .from('payables')
    .update({
      supplier_name: input.supplierName,
      amount: input.amount,
      due_date: input.dueDate,
      document: input.document,
      bank_notes: input.bankNotes ?? null,
      updated_at: new Date().toISOString(),
      ...(input.paymentSource !== undefined ? { payment_source: input.paymentSource } : {}),
    })
    .eq('company_id', ctx.companyId)
    .eq('id', input.id);
  if (error) throw error;
}

export async function deletePayable(id: string, ctx: AuthContext): Promise<void> {
  const { error } = await sb().from('payables').delete().eq('company_id', ctx.companyId).eq('id', id);
  if (error) throw error;
}

export async function payPayable(id: string, paymentSource: string, ctx: AuthContext): Promise<boolean> {
  const { data, error } = await sb().rpc('pay_payable_with_source', {
    p_company_id: ctx.companyId,
    p_payable_id: id,
    p_payment_source: paymentSource.trim(),
  });
  if (error) throw error;
  return data === true;
}

export async function cancelPayablePayment(id: string, ctx: AuthContext): Promise<void> {
  const { error } = await sb().from('payables').update({ status: 'PENDING', payment_source: '', paid_at: null, updated_at: new Date().toISOString() }).eq('company_id', ctx.companyId).eq('id', id);
  if (error) throw error;
}

// Invoices
export async function listInvoicesByPeriod(year: number, month: number | undefined, ctx: AuthContext, timezone?: string): Promise<Invoice[]> {
  const { start, end } = getPeriodRangeISO(year, month, timezone);

  const { data, error } = await sb()
    .from('invoices')
    .select('*')
    .eq('company_id', ctx.companyId)
    .gte('issue_date', start)
    .lt('issue_date', end)
    .order('issue_date', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return asArray(data).map((row) => {
    const r = asRecord(row);
    return {
      id: String(r.id),
      supplierName: String(r.supplier_name ?? ''),
      accessKey: String(r.access_key ?? ''),
      issueDate: String(r.issue_date ?? ''),
      amount: toNumber(r.amount),
      createdAt: String(r.created_at ?? ''),
    };
  });
}

export async function listAllInvoices(ctx: AuthContext): Promise<Invoice[]> {
  const { data, error } = await sb().from('invoices').select('*').eq('company_id', ctx.companyId).order('issue_date', { ascending: false }).order('created_at', { ascending: false });
  if (error) throw error;
  return asArray(data).map((row) => {
    const r = asRecord(row);
    return {
      id: String(r.id),
      supplierName: String(r.supplier_name ?? ''),
      accessKey: String(r.access_key ?? ''),
      issueDate: String(r.issue_date ?? ''),
      amount: toNumber(r.amount),
      createdAt: String(r.created_at ?? ''),
    };
  });
}

export async function getInvoiceById(id: string, ctx: AuthContext): Promise<Invoice | null> {
  const { data, error } = await sb().from('invoices').select('*').eq('company_id', ctx.companyId).eq('id', id).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const r = asRecord(data);
  return {
    id: String(r.id),
    supplierName: String(r.supplier_name ?? ''),
    accessKey: String(r.access_key ?? ''),
    issueDate: String(r.issue_date ?? ''),
    amount: toNumber(r.amount),
    createdAt: String(r.created_at ?? ''),
  };
}

export async function getInvoiceByAmount(amount: number, ctx: AuthContext): Promise<Invoice | null> {
  const { data, error } = await sb().from('invoices').select('*').eq('company_id', ctx.companyId).eq('amount', amount).limit(1).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const r = asRecord(data);
  return {
    id: String(r.id),
    supplierName: String(r.supplier_name ?? ''),
    accessKey: String(r.access_key ?? ''),
    issueDate: String(r.issue_date ?? ''),
    amount: toNumber(r.amount),
    createdAt: String(r.created_at ?? ''),
  };
}

export async function createInvoice(input: { supplierName: string; accessKey: string; issueDate: string; amount: number }, ctx: AuthContext): Promise<string> {
  const { data, error } = await sb()
    .from('invoices')
    .insert({
      company_id: ctx.companyId,
      supplier_name: input.supplierName,
      access_key: input.accessKey,
      issue_date: input.issueDate,
      amount: input.amount,
    })
    .select('id')
    .single();
  if (error) throw error;
  return String(asRecord(data).id);
}

export async function deleteInvoice(id: string, ctx: AuthContext): Promise<void> {
  const { error } = await sb().from('invoices').delete().eq('company_id', ctx.companyId).eq('id', id);
  if (error) throw error;
}

export async function listAvailableYears(ctx: AuthContext): Promise<number[]> {
  const { data: accounts } = await sb().from('payables').select('due_date').eq('company_id', ctx.companyId);
  const { data: invoices } = await sb().from('invoices').select('issue_date').eq('company_id', ctx.companyId);
  const years = new Set<number>();
  const currentYear = new Date().getFullYear();
  years.add(currentYear);
  for (const r of accounts ?? []) {
    const y = parseInt(String((r as { due_date?: string }).due_date ?? '').slice(0, 4), 10);
    if (!Number.isNaN(y)) years.add(y);
  }
  for (const r of invoices ?? []) {
    const y = parseInt(String((r as { issue_date?: string }).issue_date ?? '').slice(0, 4), 10);
    if (!Number.isNaN(y)) years.add(y);
  }
  return Array.from(years).sort((a, b) => b - a);
}

export async function deletePayablesByInvoiceNote(invoice: { supplierName: string; accessKey: string }, ctx: AuthContext): Promise<void> {
  const invoiceNumber = invoiceNumberFromAccessKey(invoice.accessKey);
  if (!invoiceNumber) return;
  const prefix = invoiceNumber;
  const { error } = await sb()
    .from('payables')
    .delete()
    .eq('company_id', ctx.companyId)
    .eq('supplier_name', invoice.supplierName)
    .like('document', `${prefix}%`);
  if (error) throw error;
}

export async function getInvoiceSumByYear(year: number, ctx: AuthContext, timezone?: string): Promise<number> {
  const { start, end } = getPeriodRangeISO(year, undefined, timezone);
  const { data, error } = await sb().from('invoices').select('amount').eq('company_id', ctx.companyId).gte('issue_date', start).lt('issue_date', end);
  if (error) throw error;
  return asArray(data).reduce((sum: number, row) => sum + toNumber(asRecord(row).amount), 0);
}

// Medicine search history
export async function findMedicineSearchHistory(normalizedQuery: string, ctx: AuthContext): Promise<MedicineSearchHistory | null> {
  const { data, error } = await sb().from('medicine_search_history').select('*').eq('company_id', ctx.companyId).eq('normalized_query', normalizedQuery).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const r = asRecord(data);
  return {
    id: String(r.id),
    query: String(r.query ?? ''),
    normalizedQuery: String(r.normalized_query ?? ''),
    results: asArray(r.results),
    resultCount: toNumber(r.result_count),
    updatedAt: String(r.updated_at ?? ''),
  };
}

export async function saveMedicineSearchHistory(query: string, normalizedQuery: string, results: unknown[], ctx: AuthContext): Promise<void> {
  const { error } = await sb().from('medicine_search_history').upsert({
    company_id: ctx.companyId,
    query,
    normalized_query: normalizedQuery,
    results,
    result_count: results.length,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'company_id,normalized_query' });
  if (error) throw error;

  const { data } = await sb().from('medicine_search_history').select('id').eq('company_id', ctx.companyId).order('updated_at', { ascending: false });
  const ids = asArray(data).map((row) => String(asRecord(row).id));
  const toDelete = ids.slice(25);
  if (toDelete.length > 0) {
    await sb().from('medicine_search_history').delete().eq('company_id', ctx.companyId).in('id', toDelete);
  }
}

export async function listMedicineSearchHistory(ctx: AuthContext): Promise<Array<{ id: string; query: string; result_count: number; updated_at: string }>> {
  const { data, error } = await sb().from('medicine_search_history').select('id, query, result_count, updated_at').eq('company_id', ctx.companyId).order('updated_at', { ascending: false }).limit(25);
  if (error) throw error;
  return asArray(data).map((row) => {
    const r = asRecord(row);
    return {
      id: String(r.id),
      query: String(r.query ?? ''),
      result_count: toNumber(r.result_count),
      updated_at: String(r.updated_at ?? ''),
    };
  });
}

export async function clearMedicineSearchHistory(ctx: AuthContext): Promise<void> {
  const { error } = await sb().from('medicine_search_history').delete().eq('company_id', ctx.companyId).neq('id', '00000000-0000-0000-0000-000000000000');
  if (error) throw error;
}
