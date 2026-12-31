export function formatLakhsCompact(value: number): string {
  if (value < 0) {
    return `-₹${Math.abs(value).toFixed(2)}L`;
  }
  return `₹${value.toFixed(2)}L`;
}

export function formatLakhsFull(value: number): string {
  const formatted = Math.abs(value).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return value < 0 ? `-₹${formatted} Lakh` : `₹${formatted} Lakh`;
}
