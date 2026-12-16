import type { NextApiRequest, NextApiResponse } from 'next';
import { listPayablesByInvoice } from '../../../database/payablesRepository';
import { requireApiAuth } from '../../../utils/serverAuth';
import { validateUuid } from '../../../utils/validation';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const ctx = await requireApiAuth(req, res);
  if (!ctx) return;

  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  const idValidation = validateUuid(req.query.id);
  if (!idValidation.ok) {
    return res.status(400).json({ error: idValidation.message });
  }
  const invoiceId = String(req.query.id).trim();

  try {
    const payables = await listPayablesByInvoice(invoiceId, ctx);
    return res.status(200).json(payables.map((payable) => ({
      id: String(payable.id),
      supplierName: payable.supplierName,
      amount: payable.amount,
      dueDate: payable.dueDate,
      document: payable.document,
      status: payable.status === 'PAID' ? 'Pago' : 'Pendente',
      bankNotes: payable.bankNotes,
      paymentSource: payable.paymentSource,
      createdAt: payable.createdAt,
    })));
  } catch (error) {
    console.error('Erro ao buscar contas da nota:', error);
    return res.status(500).json({ error: 'Erro ao buscar contas da nota.' });
  }
}
