export function formatPrice(price: number, currency = '€'): string {
  return `${price.toFixed(2)} ${currency}`
}

export function getProductTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    PRODUCT: 'Produit',
    SERVICE: 'Service',
    PACKAGE: 'Forfait',
  }
  return labels[type] || type
}

export function getProductTypeColor(type: string): string {
  const colors: Record<string, string> = {
    PRODUCT: 'blue',
    SERVICE: 'green',
    PACKAGE: 'orange',
  }
  return colors[type] || 'default'
}

export function getProductStatusLabel(isActive: boolean): string {
  return isActive ? 'Actif' : 'Inactif'
}

export function getProductStatusColor(isActive: boolean): string {
  return isActive ? 'success' : 'default'
}

export function formatProductReference(type: string, timestamp?: number): string {
  const prefixes: Record<string, string> = {
    PRODUCT: 'PRD',
    SERVICE: 'SRV',
    PACKAGE: 'PKG',
  }
  const prefix = prefixes[type] || 'PRD'
  const time = timestamp ?? Date.now().toString().slice(-6)
  return `${prefix}-${time}`
}
