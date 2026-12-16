-- Índice para buscas por prefixo de documento (LIKE 'prefixo%'),
-- usadas por /api/payables/by-invoice e por consultas de contas por nota.
create index if not exists payables_company_id_document_idx
  on public.payables (company_id, document text_pattern_ops);
