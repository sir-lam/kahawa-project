const ksh = new Intl.NumberFormat('en-KE', {
  style: 'currency',
  currency: 'KES',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatPrice = (value) => ksh.format(Number(value) || 0)

export const ROASTS = ['Light', 'Medium', 'Dark']