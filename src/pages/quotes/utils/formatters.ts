export function formatMoney(amount: number, currency = 'MAD', currencySymbol = 'DH'): string {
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

export function formatMoneyCompact(amount: number, currencySymbol = 'DH'): string {
  if (Math.abs(amount) >= 1_000_000) {
    return `${(amount / 1_000_000).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} M ${currencySymbol}`
  }
  if (Math.abs(amount) >= 1_000) {
    return `${(amount / 1_000).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} k ${currencySymbol}`
  }
  return `${amount.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currencySymbol}`
}
