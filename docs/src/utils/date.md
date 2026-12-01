# `src/utils/date.ts`

> Datas e horários no timezone `America/Recife`, sobre `dayjs`.

## O que faz

- `now()` devolve o "agora" em Recife; `parseDate(value)` respeita offset existente e converte para o TZ.
- Conversão/formatos: `toDate`, `toDateFromISO`, `toTimestamp`, `formatDateString`, `formatDateISO`, `formatMonthName`.
- Comparações: `isAfter`, `isBefore`; arrays: `getDateArray(value?)` (sem argumento, usa a data atual), `getTimeArray`, `getDateTimeArray`.
- Auxiliares: `getLastDayOfMonth`, `getPeriodRangeISO(year, month?, timezone?)` (intervalo `[início, fim)` do mês/ano no fuso, em ISO UTC — `end` deve ser usado com `lt`), `getCurrentYear`.

## Relações

- **Usa:** `dayjs` (+ plugins `utc`/`timezone` e locale `pt-br`).
- **Usado por:** páginas, componentes, `database/*` e `services/*`.
