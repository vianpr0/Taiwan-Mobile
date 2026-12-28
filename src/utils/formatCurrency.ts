const twdFormatter = new Intl.NumberFormat('zh-TW', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatCurrency(value: number): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  return `NT$ ${twdFormatter.format(safeValue)}`;
}

