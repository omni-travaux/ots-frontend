/**
 * Formatting utilities for Product module
 */

/**
 * Format product price with currency
 */
export function formatPrice(price: number, currency = '€'): string {
  return `${price.toFixed(2)} ${currency}`
}

/**
 * Format product type label
 */
export function getProductTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    PRODUCT: 'Produit',
    SERVICE: 'Service',
    PACKAGE: 'Forfait',
  }
  return labels[type] || type
}

/**
 * Format product type color for Tag component
 */
export function getProductTypeColor(type: string): string {
  const colors: Record<string, string> = {
    PRODUCT: 'blue',
    SERVICE: 'green',
    PACKAGE: 'orange',
  }
  return colors[type] || 'default'
}

/**
 * Format product status label
 */
export function getProductStatusLabel(isActive: boolean): string {
  return isActive ? 'Actif' : 'Inactif'
}

/**
 * Format product status color for Tag component
 */
export function getProductStatusColor(isActive: boolean): string {
  return isActive ? 'success' : 'default'
}

/**
 * Format product reference with prefix
 */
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
