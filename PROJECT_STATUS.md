# PROJECT_STATUS.md — Estado atual do projeto

> Fonte da verdade sobre o **estado atual** e o que está **pendente/futuro**. Não registra histórico: decisões e mudanças passadas ficam em `docs/` (ADRs e docs de código) e no histórico do Git. Todo agente deve ler antes de trabalhar e atualizar ao final de cada mudança.

Atualizado em: **12/03/2026**

## Resumo executivo

Sistema de gestão de vendas (Next.js 16 + React 19 + TypeScript + MUI + React Query). Persistência 100% Supabase; SQLite/better-sqlite3/backups removidos. OCR de boletos reabilitado localmente (PDF/imagem, linha digitável). Offline/PWA planejado para depois. Versionamento SemVer ativo (`1.3.0`, `CHANGELOG.md`, `APP_VERSION` exibida em `/settings`).

## Estado atual

| Item | Situação |
| --- | --- |
| `npm run lint` | limpo (zero problemas) |
| `npm run lint:css` | limpo (zero problemas) |
| `npm run check:css` | nenhuma classe ausente |
| `npm run styles:check` | tipagem de CSS Modules em dia |
| `npx tsc --noEmit` | zero erros |
| `npm run build` | build de produção OK |
| `node scripts/check-docs.mjs` | espelho e links consistentes |
| `node scripts/check-encoding.mjs` | sem mojibake/BOM |
| Persistência | Supabase |
| Tabela de medicamentos | planilha CMED com cabeçalhos pt-BR, aba relevante detectada e UF PE em cache (ADR 0020) |
| Resultados da tabela | cabeçalho fixo abaixo da navbar e sem quebra de palavras (`overflow-x: clip` em `html, body`) |
| Histórico da tabela | até 20 buscas/30 dias; "Limpar histórico" com largura de conteúdo |
| Nav mobile | painel lateral à esquerda abaixo de 1024px, acionado pelo nome do app; loja/usuário compactos à direita |
| Exclusão de vendas | lista congelada durante a animação: card sai no lugar, sem card extra |
| Vendas PIX | modal PIX não tem mais impressão; botão "Registrar" executa o registro padrão e fecha o modal; vendas passam a ter campo opcional `sale_type`, preenchido com `pix` nas vendas registradas via modal PIX; últimas vendas exibem o tipo ao lado da hora; formulário de venda permite escolher tipo (crédito, débito, PIX, outros) opcionalmente; campo de observações autoexpansível com limite de 500 caracteres |
| Edição de vendas | permite alterar o tipo de venda (`sale_type`, RPC `update_sale` via migration 0034); layout em grade com Data, Valor e Tipo lado a lado e botões em linha; autofoco automático suspenso durante a edição e restaurado (com foco no campo de registro) ao salvar/cancelar |
| Importação de XML | associação de distribuidora prioriza CNPJ/CPF do emitente (um ou mais por distribuidora); aliases como fallback (ADR 0021); import não considera estoque (produtos existentes ou cadastro rápido); modal de itens fecha após sucesso, sem redirecionar |
| Cadastro/registro | filtros e cadastro rápido via XML normalizados para parâmetros em inglês (`categoryId`, `brandId`, `supplierId`, `active`; `newImport`, `name`, `stock`, `unit`); botão/dropzone de importação XML removido da página (fluxo fica em `/payables`) |
| Listagem de produtos | clique na linha abre edição; cancelar em edição retorna para `/products`; filtros por categoria/marca/fornecedor usam IDs de texto; botão de edição com lápis removido |
| Cadastro/registro | defaults de categoria, marca, fornecedor e unidade usam as opções nativas (`isDefault`); layout realinhado em linhas flexíveis |
| Códigos internos | geração automática usa prefixo `PROD`/`SERV` + 11 dígitos aleatórios únicos |
| Notas fiscais | unicidade de `access_key` por empresa; importação tolera `23505` (ADR 0022); `/payables`: escolha Importar Valores/Itens/Ambos vem após seleção do arquivo; por padrão vem pré-selecionado “Valores”; o arquivo é reutilizado nos itens; em Ambos, preview dos itens pré-carrega em paralelo e o modal só abre após concluir valores, já carregado; fluxo de importação não fecha por clique fora nem Esc; criação de distribuidora deduplica aliases repetidos; a busca pesquisa distribuidora, observações, valor, documento, status e local de pagamento, mas as sugestões continuam somente com distribuidoras; datas e status do filtro persistem no localStorage sem atualizar automaticamente no dia seguinte; opções legadas de Ano/Mês removidas e todas as contas são carregadas; modal de importação exibe distribuidora associada, CNPJ e valor da nota |
| Emissão da conta | modal de detalhes exibe "Emissão" (somente leitura) acima de Distribuidora quando a conta corresponde a uma nota importada — `issueDate` derivado de `invoices` pelo `document`; oculto quando vazio |
| Detalhes da nota | clique (ou Enter/Espaço) na linha de "Notas do mês" abre modal somente leitura carregado sob demanda, com skeleton, exibindo chave de acesso, datas de importação/emissão, nome, número do documento, valor e contas vinculadas (valor e vencimento); vínculo oficial conta → nota por `payables.invoice_id` (migration 0037), sem ambiguidade de prefixo de documento |
| Pagamento de contas | antes da confirmação, seleção opcional de local de pagamento com sugestões; o campo recebe foco ao abrir, e Enter confirma somente quando preenchido (vazio mantém comportamento padrão); opção digitada é salva na conta e na lista compartilhada da empresa atomicamente; conta paga permite editar o local de pagamento inline no modal de detalhes (mesmo estilo dos demais campos), com a API bloqueando a alteração em contas pendentes; busca textual procura distribuidora, observações, valor, documento, status e local de pagamento, mas sugestões continuam só com distribuidoras; hover/focus no status exibe observações e local de pagamento; admins podem adicionar/remover sugestões em `/settings` |
| Zoom da interface e `/settings` | `uiZoom` (80%–120%) pré-aplicado em `_document.tsx` (`zoom` + `--ui-zoom`), unidades `vh`/`vw` compensadas por `--ui-zoom`, e `/settings` usa componente `Masonry` real por colunas (sem colunas vazias à direita) |
| Offline/PWA | não implementado |
| Teste manual | funcionalidades críticas validadas; OCR exercitado com fixtures de imagem/PDF; fluxo Supabase/auth e deploy ainda não exercitados em runtime |

## Pendentes

- **Fase 5 / deploy:** publicar na Vercel, configurar variáveis de ambiente, validar upload XLSX (`/tmp` ou Storage) e exercitar o fluxo completo em runtime.
- **Auth/multiempresa/multi-loja:** validação runtime completa antes do rollout definitivo.
- **Vínculo conta → nota (`invoice_id`):** aplicar `supabase/migrations/0036-payables-document-index.sql` (índice de prefixo para fallback legado) e `supabase/migrations/0037-payables-invoice-id.sql` (`payables.invoice_id`, índice por empresa/nota e backfill das contas existentes).
- **Banco do navbar / PIX / auto consolidação / avatars:** aplicar `supabase/migrations/0016-add-user-avatar-url.sql`, `supabase/migrations/0017-add-pix-presets-to-company-settings.sql`, `supabase/migrations/0018-add-auto-consolidation-settings.sql` e `supabase/migrations/0019-create-avatars-storage-bucket.sql`, 
`supabase/migrations/0020-add-company-store-profile-fields.sql`, 
`supabase/migrations/0021-add-user-contact-fields.sql`, 
`supabase/migrations/0022-add-atomic-pix-preset-functions.sql`, 
`supabase/migrations/0023-add-deactivate-store-function.sql`, 
`supabase/migrations/0024-add-auto-consolidation-mode.sql`, 
`supabase/migrations/0025-multiple-company-bootstraps.sql`, `supabase/migrations/0026-add-sale-field-scales.sql`, `supabase/migrations/0027-add-sale-idempotency.sql`, `supabase/migrations/0028-add-session-rotation.sql`, `supabase/migrations/0030-add-company-settings-distributors.sql`.

- **Tabela de medicamentos:** migrada para local-first (IndexedDB); não requer SQL nem API na Vercel. A limpeza de dados do site exige contato-upload novamente da planilha.

## Futuras / Melhorias sugeridas

- **Offline/PWA:** funcionamento offline com cache em `localStorage` + IndexedDB e app instalável. Decisões de arquitetura e sincronização ficam para um ADR próprio quando a fase começar.
- **Melhorias recomendadas (P2/P3 do `DOCS.md`):** abstração de dados de tabela/histórico; tipagem forte de `fetch`; extrair XML de `contas/import.ts`; testes automatizados; validação transversal de tamanho máximo de strings.
- **Qualidade:** validação manual adicional em `npm run dev` para cenários não cobertos pelo teste crítico; revisão da formatação de exportação (`jspdf`/`xlsx`); remoção futura de classes CSS legadas não referenciadas.
- **Manutenção:** manter docs e este arquivo alinhados a qualquer evolução de API ou regra.

## Como manter este arquivo

- Registre apenas **estado atual**, **pendentes** e **futuro**; não adicione seções de histórico.
- Mudanças e decisões passadas pertencem aos docs (`docs/`, ADRs) e ao histórico do Git.
- Atualize a data no topo a cada revisão.
- Atualize também o doc correspondente em `docs/` (e `docs/README.md`/`CONTEXT.md` se necessário) antes de encerrar a tarefa.
