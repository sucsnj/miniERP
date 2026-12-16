# Supabase — guia de integração

> Banco oficial do ERP a partir da migração registrada no ADR 0012. Substitui os cinco bancos SQLite locais. Este guia cobre aplicação do schema, convenções e operação; o estado das fases fica em `PROJECT_STATUS.md`.

## Aplicar o schema

1. Crie (ou abra) o projeto no painel do Supabase.
2. Abra **SQL Editor** e cole o conteúdo de `supabase/schema.sql`.
3. Execute uma vez. O script é idempotente (`if not exists` / `on conflict`) para criação de tabelas/índices; RPCs são resubstituídas por `create or replace`.
4. Confira em **Table Editor** os tenants (`companies`, `stores`, `users`, `user_stores`, `sessions`, `company_settings`) e as tabelas de negócio. Não há seed global: o primeiro admin cria/adota a empresa e recebe os cadastrais padrão atomicamente via `bootstrap_company_admin`.
5. Para banco pré-ADR 0013, aplique `supabase/migrations/0013-auth-multi-tenant.sql` após backup completo. O script atribui dados legados a uma empresa `Empresa legada`, cria loja `Loja principal` e prepara as constraints multi-loja.
5.1. Se aparecer `PGRST202` para `bootstrap_company_admin`, aplique `supabase/migrations/0014-fix-bootstrap-company-admin.sql` no SQL Editor e confirme a função em Database → Functions.
5.2. Para foto na navbar, aplique `supabase/migrations/0016-add-user-avatar-url.sql`; a coluna `users.avatar_url` é opcional e o frontend usa inicial do nome quando não há foto.
5.3. Para salvar presets de PIX na empresa, aplique `supabase/migrations/0017-add-pix-presets-to-company-settings.sql`; a coluna `company_settings.pix_presets` guarda um JSON compartilhado por empresa.
5.4. Para auto consolidação mensal configurável, aplique `supabase/migrations/0018-add-auto-consolidation-settings.sql`; `auto_consolidation_enabled` ativa/desativa e `auto_consolidation_day` define o dia (1–28) do mês seguinte.
5.5. Para foto de perfil no perfil do administrador, aplique `supabase/migrations/0019-create-avatars-storage-bucket.sql`; o bucket público `avatars` aceita imagens de até 5 MB.
5.6. Para dados cadastrais completos de empresa e loja, aplique `supabase/migrations/0020-add-company-store-profile-fields.sql`.
5.7. Para dados de contato do administrador, aplique `supabase/migrations/0021-add-user-contact-fields.sql`.
5.8. Para operações atômicas de presets PIX da empresa, aplique `supabase/migrations/0022-add-atomic-pix-preset-functions.sql`.
5.9. Para desativação segura de loja e reassociação automática de vendedores, aplique `supabase/migrations/0023-add-deactivate-store-function.sql`.
5.10. Para modo de auto consolidação e função `missing_monthly_consolidation_months`, aplique `supabase/migrations/0024-add-auto-consolidation-mode.sql`.
5.11. Para permitir múltiplos admins de empresas distintas via bootstrap autenticado com `PIN_MASTER`, aplique `supabase/migrations/0025-multiple-company-bootstraps.sql`.
5.12. Para ampliação visual dos campos de registro (`Data`, `Valor` e `Observações`), aplique `supabase/migrations/0026-add-sale-field-scales.sql`; as colunas `field_scale_date`, `field_scale_value` e `field_scale_observations` compartilham a ampliação da empresa (`1.0`, `1.2`, `1.5`, `2.0` ou `2.5`; padrão `1.0`).
5.13. Para idempotência/retry seguro do registro de vendas, aplique `supabase/migrations/0027-add-sale-idempotency.sql`; adiciona `sales.idempotency_key`, índice único parcial por loja e novo parâmetro opcional em `create_sale`.
5.14. Para reforço de sessões (rolling 14 dias, limite absoluto 30 dias e rotação de hash com grace period), aplique `supabase/migrations/0028-add-session-rotation.sql`; adiciona `previous_token_hash`, `previous_token_expires_at` e `last_rotated_at` em `sessions`.
5.15. Para distribuição de distribuidoras por empresa, aplique `supabase/migrations/0030-add-company-settings-distributors.sql`; adiciona `company_settings.distributor_config` (JSONB array).
5.16. Para registrar local de pagamento em pagamentos de contas, aplique `supabase/migrations/0035-payable-payment-sources.sql`; adiciona `payables.payment_source`, a lista compartilhada `company_settings.payment_source_options` e a RPC atômica `pay_payable_with_source`.
5.17. Para índice de busca por prefixo de documento em contas (compatibilidade com consultas legadas), aplique `supabase/migrations/0036-payables-document-index.sql`.
5.18. Para vínculo explícito conta → nota fiscal, aplique `supabase/migrations/0037-payables-invoice-id.sql`; adiciona `payables.invoice_id` (FK para `invoices`, `on delete set null`), o índice `payables_company_id_invoice_id_idx` e faz backfill das contas existentes pelo prefixo mais longo do documento.
6. Confira em **Database → Functions** as RPCs listadas abaixo.

## Variáveis de ambiente

Já presentes no `.env.local` (e devem ser configuradas na Vercel):

| Variável | Uso |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto. |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave **somente servidor** usada pelas API routes. Nunca expor no browser. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Reservada para acesso client-side futuro; não usada nesta fase. |
| `PIN_MASTER` | Bootstrap do primeiro admin; somente servidor. Exigida a partir da Fase 2 (auth core). |

A validação é centralizada em `src/utils/env.ts` e falha na primeira leitura se `NEXT_PUBLIC_SUPABASE_URL` (URL http/https) ou `SUPABASE_SERVICE_ROLE_KEY` estiverem ausentes/inválidas.

## Convenções do banco

- Schema único: `public`.
- Nomes em inglês `snake_case`; chaves `uuid` (`gen_random_uuid()`).
- **Multiempresa:** toda tabela de negócio possui `company_id`; dados são invisíveis a outros tenants.
- **Multi-loja:** `sales` e `monthly_sales` também possuem `store_id`; cadastrais são compartilhados no escopo da empresa.
- Dinheiro `numeric(14,2)`; quantidade `numeric(14,3)`; estoque `integer`.
- Datas de negócio `date`; auditoria `timestamptz` (`created_at`, `updated_at`).
- Enums de baixa cardinalidade em `text` + `CHECK` (`PRODUCT|SERVICE`, `PENDING|PAID`, `IN|OUT|ADJUST`).
- `is_default` = registro de fallback; `is_system` = seed protegido contra edição/exclusão.
- `updated_at` é atualizado por trigger `set_updated_at`.

## Tabelas

| Domínio | Tabelas |
| --- | --- |
| Tenant | `companies`, `stores`, `users`, `user_stores`, `sessions`, `company_settings` (incluindo `distributor_config`) |
| Vendas | `sales`, `sale_items`, `monthly_sales` |
| Catálogo | `categories`, `brands`, `suppliers`, `units_of_measure`, `products`, `product_barcodes`, `product_units`, `services` |
| Estoque | `stock_movements` |
| Contas | `payables` (inclui `payment_source`), `invoices` |
| Tabela de medicamentos | `medicine_search_history` |

## RPCs

| RPC | Para que serve |
| --- | --- |
| `bootstrap_company_admin` | Para os primeiros admin/tenants de instalação vazia, reivindica tenant legado; nos demais casos, cria empresa/loja/settings/admin atomicamente. |
| `apply_stock_movement` | Atualiza `products.stock` e grava `stock_movements` atomicamente; filtra por `company_id`. |
| `create_sale` | Cria venda + itens + saída de estoque dos produtos; exige `company_id`/`store_id`. |
| `update_sale` | Atualiza venda/itens + reconcilia diferenças de estoque; exige `company_id`/`store_id`. |
| `delete_sale` | Exclui a venda no tenant/loja informados (itens caem por cascade; não devolve estoque). |
| `pay_payable_with_source` | Marca uma conta como paga e registra a opção usada na lista compartilhada da empresa na mesma transação. |
| `create_product` / `update_product` | Produto + códigos de barras + unidades + estoque inicial/ajuste. |
| `delete_product` | Exclui produto (dependências em cascade). |
| `create_service` / `update_service` / `delete_service` | CRUD de serviços com código interno automático. |
| `delete_category` / `update_category` | Protege seeds e repõe produtos/serviços na categoria default. |
| `delete_brand` / `update_brand` | Protege seed e repõe produtos na marca default. |
| `delete_supplier` / `update_supplier` | Protege seed e repõe produtos no fornecedor default. |
| `delete_unit_of_measure` / `update_unit_of_measure` | Protege seeds e repõe produtos/unidades na unit default. |
| `save_medicine_search` | Upsert do histórico + poda para os 25 mais recentes. |
| `list_products` / `list_services` | Listagens com busca, filtros, joins e paginação em `jsonb`; exigem `company_id`. |

Todas as RPCs de negócio foram alteradas para operar com `company_id` (e `store_id` onde aplicável), validando o tenant antes de consultar/alterar dados.

## Segurança

- RLS habilitado em todas as tabelas **sem policies**: `anon`/`authenticated` não leem nem escrevem.
- O app usa a `service role` somente no servidor (API routes). Se um dia o cliente acessar o banco direto, será preciso criar policies e autenticação.
- Tenant isolation é aplicada server-side: API routes/repositories/RPCs recebem `company_id`/`store_id` da sessão, nunca do cliente livre.
- `revoke` explícito de tabelas/sequences/funções para `anon`/`authenticated`; `execute` concedido a `service_role`.
- `PIN_MASTER`, sessões e hashes de senha nunca são `NEXT_PUBLIC_*`.

## Vercel

- O Supabase elimina a restrição do SQLite; as API routes com `service role` funcionam em serverless.
- OCR/PDF funciona localmente sem binários de sistema (ver ADR 0014). O upload XLSX de `/medicine-table` usa `multer` em `uploads/` e ainda precisará gravar em `/tmp` ou Supabase Storage.
- Autenticação própria e multiempresa/multi-loja são definidas no ADR 0013; schema e proteção server-side ficam em rollout pausado.

## Estado da migração

- Fase 5: Vercel (variáveis de ambiente, upload XLSX em `/tmp`/Storage).
- ADR 0013 Fase 1: schema multi-tenant, `bootstrap_company_admin` e migration `supabase/migrations/0013-auth-multi-tenant.sql`.
- Próximas ADR 0013: auth core, tenant enforcement nas APIs, permissões, UI e settings por empresa.
