export interface AccountDetails {
  id: string;
  supplierName: string;
  amount: number;
  dueDate: string;
  document: string;
  status: 'Pendente' | 'Pago';
  bankNotes?: string;
  paymentSource?: string;
  createdAt?: string;
  issueDate?: string;
}

interface AccountResponse {
  id?: string;
  message?: string;
  error?: string;
}

interface ImportXmlResponse {
  sucesso?: boolean;
  message?: string;
  error?: string;
  registros?: Array<{
    supplierName: string;
    amount: number;
    dueDate: string;
    document: string;
  }>;
}

export interface DistributorConfig {
  id: string;
  name: string;
  taxIds: string[];
  aliases: string[];
  enabled: boolean;
  rules: { id: string; name: string; type: 'amount_adjustment' | 'name_override'; value: number | string; enabled: boolean }[];
}

export interface ImportXmlConflictResponse {
  code: 'DISTRIBUTOR_NOT_FOUND';
  xmlDistributorName: string;
  xmlDistributorTaxId?: string | null;
  availableDistributors: DistributorConfig[];
}

export type ImportPayablesXmlResponse =
  | ({ sucesso: true } & ImportXmlResponse)
  | ({ sucesso: false } & ImportXmlConflictResponse)
  | { sucesso?: false; error: string };

async function parseResponse<T>(response: Response): Promise<T> {
  const text = await response.text();
  const body = text ? JSON.parse(text) : {};

  if (!response.ok) {
    const message =
      typeof body === 'object' && body !== null && 'error' in body
        ? String((body as { error?: unknown }).error)
        : `HTTP ${response.status}`;
    throw new Error(message);
  }

  return body as T;
}

function mapAccount(row: Partial<AccountDetails> & Record<string, unknown>): AccountDetails {
  const status = String(row.status ?? 'PENDING').toUpperCase();
  return {
    id: String(row.id ?? ''),
    supplierName: String(row.supplierName ?? row.supplier_name ?? ''),
    amount: Number(row.amount ?? 0),
    dueDate: String(row.dueDate ?? row.due_date ?? ''),
    document: String(row.document ?? ''),
    status: status === 'PAID' || status === 'PAGO' || status === 'PAGO' ? 'Pago' : 'Pendente',
    bankNotes: row.bankNotes == null ? undefined : String(row.bankNotes),
    paymentSource: String(row.paymentSource ?? row.payment_source ?? ''),
    createdAt: row.createdAt == null ? undefined : String(row.createdAt),
    issueDate: row.issueDate == null ? undefined : String(row.issueDate),
  };
}

export const registerAccount = async (
  supplierName: string,
  amount: number,
  dueDate: string,
  document: string,
  bankNotes?: string,
) => {
  const response = await fetch('/api/payables', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ supplierName, amount, dueDate, document, bankNotes }),
  });
  return parseResponse<AccountResponse>(response);
};

export const importAccountsFromXml = async (xml: string) => {
  const response = await fetch('/api/payables/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ xml }),
  });
  return parseResponse<ImportXmlResponse>(response);
};

export const importPayablesXml = async (
  xml: string,
  override: { distributorId?: string; newDistributorName?: string; newDistributorTaxId?: string; newDistributorAliases?: string[] } = {},
): Promise<ImportPayablesXmlResponse> => {
  const response = await fetch('/api/payables/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ xml, ...override }),
  });
  const text = await response.text();
  const body = text ? JSON.parse(text) as Record<string, unknown> : {};

  if (response.status === 409) {
    return {
      sucesso: false,
      code: 'DISTRIBUTOR_NOT_FOUND',
  xmlDistributorName: String(body.xmlDistributorName ?? ''),
  xmlDistributorTaxId: body.xmlDistributorTaxId == null ? null : String(body.xmlDistributorTaxId),
  availableDistributors: Array.isArray(body.availableDistributors)
        ? body.availableDistributors as DistributorConfig[]
        : [],
    };
  }

  if (!response.ok) {
    const message = 'error' in body ? String(body.error) : 'Não foi possível importar XML.';
    throw new Error(message);
  }

  return body as unknown as ImportPayablesXmlResponse;
};

export const fetchAvailableYears = async (): Promise<number[]> => {
  const response = await fetch('/api/payables/years');
  if (!response.ok) throw new Error('Erro ao buscar anos disponíveis');
  return (await response.json()) as number[];
};

export const fetchAccounts = async (year?: number, month?: number): Promise<AccountDetails[]> => {
  const params = new URLSearchParams();
  if (year !== undefined) params.append('year', String(year));
  if (month !== undefined) params.append('month', String(month));

  const query = params.toString();
  const response = await fetch(query ? `/api/payables?${query}` : '/api/payables');
  const rows = await parseResponse<Array<Record<string, unknown>>>(response);
  return (Array.isArray(rows) ? rows : []).map(mapAccount);
};

export const fetchAccountsByInvoice = async (invoiceId: string): Promise<AccountDetails[]> => {
  const params = new URLSearchParams({ id: invoiceId });
  const response = await fetch(`/api/payables/by-invoice?${params.toString()}`);
  const rows = await parseResponse<Array<Record<string, unknown>>>(response);
  return (Array.isArray(rows) ? rows : []).map(mapAccount);
};

export const payAccount = async (id: string | number, paymentSource = '') => {
  const response = await fetch('/api/payables', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'pagar', id, paymentSource }),
  });
  return parseResponse<AccountResponse>(response);
};

export const cancelAccountPayment = async (id: string | number) => {
  const response = await fetch('/api/payables', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'cancelar', id }),
  });
  return parseResponse<AccountResponse>(response);
};

export const updateAccount = async (
  id: string | number,
  supplierName: string,
  amount: number,
  dueDate: string,
  document: string,
  bankNotes?: string,
  paymentSource?: string,
) => {
  const response = await fetch('/api/payables', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, supplierName, amount, dueDate, document, bankNotes, paymentSource }),
  });
  return parseResponse<AccountResponse>(response);
};

export const deleteAccount = async (id: string | number) => {
  const response = await fetch('/api/payables', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id }),
  });
  return parseResponse<AccountResponse>(response);
};
