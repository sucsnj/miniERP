-- Vínculo explícito conta -> nota fiscal.
-- Antes o vínculo era inferido pelo prefixo numérico do `document`, o que era
-- ambíguo quando um número de nota era prefixo de outro (ex.: 1 e 12).

begin;

alter table public.payables
  add column if not exists invoice_id uuid references public.invoices(id) on delete set null;

create index if not exists payables_company_id_invoice_id_idx
  on public.payables (company_id, invoice_id);

-- Backfill best-effort dos vínculos existentes: escolhe a nota com o prefixo
-- mais longo que casa com o documento e, em empate, a de mesmo fornecedor.
with invoice_prefixes as (
  select
    i.id,
    i.company_id,
    i.supplier_name,
    coalesce(nullif(ltrim(substring(i.access_key from 26 for 9), '0'), ''), '0') as prefix
  from public.invoices i
  where i.access_key is not null
    and length(i.access_key) >= 34
    and substring(i.access_key from 26 for 9) ~ '^[0-9]+$'
),
candidates as (
  select
    p.id as payable_id,
    ip.id as invoice_id,
    row_number() over (
      partition by p.id
      order by
        length(ip.prefix) desc,
        (lower(ip.supplier_name) = lower(p.supplier_name)) desc,
        ip.id
    ) as rn
  from public.payables p
  join invoice_prefixes ip
    on ip.company_id = p.company_id
   and p.document like ip.prefix || '%'
  where p.invoice_id is null
    and substring(p.document from length(ip.prefix) + 1) ~ '^[1-9][0-9]*$'
)
update public.payables p
set invoice_id = c.invoice_id
from candidates c
where c.payable_id = p.id
  and c.rn = 1;

commit;
