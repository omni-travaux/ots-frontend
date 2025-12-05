export function formatMoney(amount: number, currency = 'MAD', currencySymbol = 'DH'): string {
  // Use custom symbol instead of Intl for MAD
  if (currency === 'MAD') {
    return `${amount.toFixed(2)} ${currencySymbol}`
  }
  
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatMoneySimple(amount: number, currencySymbol = 'DH'): string {
  return `${amount.toFixed(2)} ${currencySymbol}`
}

export function formatDate(date: string | Date, format = 'DD/MM/YYYY'): string {
  const d = new Date(date)
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = d.getFullYear()

  if (format === 'DD/MM/YYYY') {
    return `${day}/${month}/${year}`
  }

  return d.toLocaleDateString('fr-FR')
}

export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`
}
