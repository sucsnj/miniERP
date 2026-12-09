// Constante exportada com função.
export const formatCurrency = (value: number, decimals: number = 0): string => {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
};

// Constante exportada com função.
export const formatCurrencyNumber = (value: number, decimals: number = 0): number => {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
};

export const formatBRLInput = (value: string): string => {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';
  return formatCurrency(Number(digits) / 100, 2);
};

export const formatBRLNumber = (value: number): string => {
  if (!Number.isFinite(value)) return '';
  return formatCurrency(value, 2);
};
