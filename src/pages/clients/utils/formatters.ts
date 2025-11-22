/**
 * Formatting utilities for Client module
 */

/**
 * Format date for display
 */
export function formatDate(value: string | Date): string {
  const parsed = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(parsed.getTime())) {
    return '—'
  }
  return parsed.toLocaleDateString('fr-FR')
}

/**
 * Format phone number
 */
export function formatPhone(phone?: string): string {
  if (!phone) return '—'
  // Simple formatting for French numbers: +33 6 12 34 56 78
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 10) {
    return cleaned.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5')
  }
  return phone
}

/**
 * Get initials from name
 */
export function getInitials(name?: string): string {
  if (!name) return '?'
  const parts = name.trim().split(' ')
  if (parts.length === 1) return parts[0][0]?.toUpperCase() || '?'
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

/**
 * Format client type label
 */
export function getClientTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    individual: 'Particulier',
    company: 'Entreprise',
    professional: 'Professionnel',
  }
  return labels[type] || type
}

/**
 * Format client type color for Tag component
 */
export function getClientTypeColor(type: string): string {
  const colors: Record<string, string> = {
    individual: 'blue',
    company: 'green',
    professional: 'purple',
  }
  return colors[type] || 'default'
}

/**
 * Format full address
 */
export function formatAddress(
  street?: string,
  city?: string,
  postalCode?: string,
  country?: string
): string {
  const parts = [street, postalCode, city, country].filter(Boolean)
  return parts.join(', ') || '—'
}
