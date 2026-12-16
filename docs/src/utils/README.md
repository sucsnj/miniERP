# `src/utils`

> Índice dos utilitários de `src/utils/` — formatação, parsing, validação, datas, PIX, DOM e hooks auxiliares.

| Arquivo | Resumo |
| --- | --- |

| [businessProfile.md](./businessProfile.md) | Normalização/validação de dados cadastrais de empresa e loja. |
| [captalize.md](./captalize.md) | Capitalização de texto. |
| [cart.md](./cart.md) | Resumo do carrinho (`getCartSummary`). |

| [companyCache.md](./companyCache.md) | Cache em memória da razão social da empresa (TTL 10 min). |
| [clipboard.md](./clipboard.md) | Cópia para a área de transferência com fallback. |
| [distributors.md](./distributors.md) | Normalização, busca e aplicação das distribuidoras/regras da importação. |
| [date.md](./date.md) | Datas/horas em `America/Recife` (`dayjs`). |
| [download.md](./download.md) | Download de Data URL no navegador. |
| [env.md](./env.md) | Validação das variáveis de ambiente do servidor Supabase. |
| [loginRateLimit.md](./loginRateLimit.md) | Limite básico de tentativas de login em memória. |
| [password.md](./password.md) | Hash/verificação/validação de senha e login. |
| [serverAuth.md](./serverAuth.md) | Helpers server-only de autenticação e sessão. |
| [edit.md](./edit.md) | Regra de janela de edição de vendas (2 dias). |
| [focus.md](./focus.md) | Focus trap para modais. |
| [appVersion.md](./appVersion.md) | Versão atual do app (`APP_VERSION`) lida do `package.json`. |
| [formatter.md](./formatter.md) | Formatação/máscara monetária BRL. |
| [forms.md](./forms.md) | Realce e mostrar/ocultar campos de formulário. |
| [layout.md](./layout.md) | Estilos inline compartilhados de layout masonry. |
| [number.md](./number.md) | Parsing de números e moeda. |
| [payables.md](./payables.md) | Formatação do tooltip de status de contas a pagar. |
| [pix.md](./pix.md) | Payload PIX EMVCo e validação de chaves. |
| [pixActions.md](./pixActions.md) | Baixar PNG do QR Code. |
| [pixPrintPdf.md](./pixPrintPdf.md) | Gerar PDF de impressão do PIX. |
| [productPrice.md](./productPrice.md) | Preço de venda e margem do catálogo. |
| [productUnits.md](./productUnits.md) | Regras das unidades de medida do produto. |
| [qrPix.md](./qrPix.md) | Renderização e exportação do QR Code. |
| [queryProfiles.md](./queryProfiles.md) | Perfis de `useQuery` para queries tenant-scoped. |
| [queryKeys.md](./queryKeys.md) | Fábrica de queryKeys do TanStack Query com isolamento por tenant. |
| [queryPredicates.md](./queryPredicates.md) | Predicados puros de `queryKey` tenant-scoped para `get/set`/`invalidate`. |
| [shortcuts.md](./shortcuts.md) | Hooks de atalhos de teclado. |
| [stock.md](./stock.md) | Ajustes de estoque em vendas (`getSaleStockAdjustments`). |
| [toast.md](./toast.md) | Store singleton de notificações. |
| [validation.md](./validation.md) | Validações de campos `{ ok, message }`. |
