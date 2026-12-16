import type { NextApiRequest, NextApiResponse } from 'next';
import { listPayablesByInvoice } from '../../../database/payablesRepository';
import { requireApiAuth } from '../../../utils/serverAuth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const ctx = await requireApiAuth(req, res);
  if (!ctx) return;

  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  const id = req.query.id;
  if (typeof id !== 'string' || !id.trim()) {
    return res.status(400).json({ error: 'ID da nota é obrigatório.' });
  }

  const payables = await listPayablesByInvoice(id, ctx);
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
}
