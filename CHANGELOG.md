# Changelog

Todas as mudanças notáveis deste projeto são documentadas neste arquivo.

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e versionamento em [Semantic Versioning](https://semver.org/lang/pt-BR/).

## [1.3.2] - 2026-12-16

### Corrigido

- `/api/invoices`: valida `id` como UUID no `GET ?id=` e no `DELETE { id }`, retornando `400` em vez de erro 500 do Postgres para entrada inválida.

## [1.3.1] - 2026-12-16

### Corrigido

- Exclusão de nota com `deleteAccounts` remove apenas contas com `invoice_id` da nota; removido o fallback por prefixo de `document`, que podia apagar contas de outra nota com número prefixo.
- Reimportação de XML vincula contas existentes sem `invoice_id` à nota atual (caso de nota excluída sem `deleteAccounts` e recriada).
- `getInvoiceIssueDateForPayable` usa o `invoiceId` vinculado quando disponível, eliminando a ambiguidade de prefixo na data de emissão.
- Migration `0037`: backfill ignora `access_key` cujo trecho do número da nota não seja numérico.

## [1.3.0] - 2026-12-16

### Adicionado

- Vínculo explícito conta → nota fiscal: coluna `payables.invoice_id` com índice `payables_company_id_invoice_id_idx` e backfill dos registros existentes (migration `0037`).
- A importação de XML cria/reutiliza a nota antes das contas e grava `invoice_id` em cada conta.

### Alterado

- `GET /api/payables/by-invoice` lista contas por `invoice_id`, eliminando a ambiguidade quando um número de nota é prefixo de outro (ex.: notas `1` e `12`).
- Exclusão de nota com `deleteAccounts` remove as contas por `invoice_id`, mantendo fallback por prefixo apenas para contas legadas sem vínculo.

## [1.2.1] - 2026-12-16

### Corrigido

- `GET /api/payables/by-invoice`: valida `id` como UUID (evita erro 500 do Postgres com entrada arbitrária) e trata falhas internas com `500` genérico, sem expor detalhes.

### Adicionado

- Índice `payables_company_id_document_idx` (`company_id, document text_pattern_ops`, migration `0036`) para a busca por prefixo de documento conforme a base cresce.

## [1.2.0] - 2026-12-16

### Adicionado

- `GET /api/payables/by-invoice?id=`: retorna somente as contas vinculadas a uma nota fiscal, isoladas por empresa, com validação do prefixo + sufixo do documento.
- `fetchAccountsByInvoice` em `src/services/payablesService.ts`.

### Alterado

- `/payables` · Detalhes da nota: usa o endpoint dedicado (chave tenant `payables/by-invoice/<id>`) em vez de reutilizar a tabela inteira de contas; abertura mais leve conforme a base cresce.

## [1.1.3] - 2026-12-16

### Corrigido

- `/payables` · Detalhes da nota: abertura mais rápida; o modal não refaz mais `GET /api/payables` (tabela inteira de contas + todas as notas) a cada abertura, reutilizando as contas já carregadas pela página.

## [1.1.2] - 2026-12-16

### Corrigido

- `/payables` · Layout: o crescimento do card "Leitura de Contas" não empurra mais o card "Resumo geral"; a Agenda e o conteúdo principal ficam em colunas independentes.

## [1.1.1] - 2026-12-16

### Alterado

- `/payables` · Resumo: card "Resumo" renomeado para "Resumo geral" e coluna "Acumulado anual" renomeada para "Acumulado".
- `/payables` · Totais por distribuidora: formatação/estilização alinhada ao card "Totais e contadores" (linhas com separador, badge de quantidade e valor à direita).

## [1.1.0] - 2026-12-16

### Adicionado

- `/payables` · Consolidação mensal: badges com a contagem de contas por mês (total no mês, pagas e pendentes), respeitando o ano selecionado.

## [1.0.0] - 2026-12-03

Consolidação do primeiro release estável do MiniERP. A versão `1.0.0` marca o estado atual do produto: base multi-tenant em Supabase, fluxos principais de vendas/estoque/contas operacionais e documentação/validações do projeto consolidadas (não houve releases semânticos anteriores; `0.1.0` era apenas placeholder inicial do pacote).

### Adicionado

- **Base do app e persistência**: aplicação Next.js + React + TypeScript com migração do armazenamento local para Supabase/Postgres (schema, RLS/RPCs e remoção do legado SQLite/better-sqlite3).
- **Autenticação e multi-tenant**: login por apelido/e-mail, bootstrap do primeiro admin, sessões com rotação/sliding, contexto de autenticação, papéis (`admin`/`merchant`), isolamento por empresa/loja e gestão administrativa de empresas, lojas e vendedores.
- **Vendas e histórico**: registro diário de vendas, edição/exclusão com regras de janela, totais, gráfico, histórico, resumo/consolidação mensal, exportações, idempotência no registro e melhorias de UX/foco no fluxo de lançamento.
- **Catálogo, estoque e cadastro**: produtos/serviços, categorias, marcas, fornecedores, unidades, movimentações de estoque, importação de itens por XML, código interno automático e cadastro rápido.
- **Contas a pagar e notas**: gestão de contas, importação de XML de NF-e, notas/invoices, filtros persistidos, locais/meios de pagamento, observações, status, detalhes de nota, emissão vinculada e melhorias de pagamento.
- **PIX**: geração de QR Code PIX, presets compartilhados por empresa, dados PIX em configurações e fluxo de registro pelo modal PIX.
- **Tabela de medicamentos (CMED)**: upload/consulta local-first da planilha CMED (IndexedDB), normalização de cabeçalhos pt-BR, detecção da aba relevante, UF de referência e histórico de buscas.
- **Configurações e perfil**: configurações por empresa com overrides locais (tema, fuso, recentes, foco, zoom da interface, auto consolidação, campos de venda), perfil do usuário/admin com avatar e dados de contato.
- **OCR de boletos**: leitura local de linha digitável (imagem/PDF) com histórico local.
- **Qualidade e documentação**: padronização de nomenclatura/estrutura, documentação espelhada em `docs/src/`, ADRs, scripts de checagem (docs, encoding, CSS modules) e regras operacionais em `AGENTS.md`.

### Alterado

- Normalização de identificadores/rotas para inglês e refinamentos de layout/UX nas telas principais (vendas, contas a pagar, configurações, tabela, navegação mobile).
- Máscaras monetárias BRL (pt-BR, 2 casas) em campos de valor e correção da leitura de decimais em XML NF-e.

### Corrigido

- Ajustes de autenticação/sessão expirada, isolamento multi-tenant, importações XML/notas, datas/fuso, cache/invalidação React Query, layout responsivo/masonry e regressões de fluxo em vendas/contas.
