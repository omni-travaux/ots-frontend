/**
 * Calculation utilities for Client module
 */

import type { Contact } from '@redux/features/client'

/**
 * Calculate total number of contacts by type (based on whether they have a company)
 */
export function calculateContactsByType(contacts: Contact[]): {
  withCompany: number
  individual: number
  total: number
} {
  const stats = {
    withCompany: 0,
    individual: 0,
    total: contacts.length,
  }

  contacts.forEach(contact => {
    if (contact.company?.name) {
      stats.withCompany++
    } else {
      stats.individual++
    }
  })

  return stats
}

/**
 * Calculate contacts with complete information
 */
export function calculateCompleteContacts(contacts: Contact[]): number {
  return contacts.filter(
    contact => contact.name && contact.email && contact.phone && contact.company?.name
  ).length
}

/**
 * Calculate contacts created in period
 */
export function calculateContactsInPeriod(
  contacts: Contact[],
  startDate: Date,
  endDate: Date
): number {
  return contacts.filter(contact => {
    const created = new Date(contact.created_at)
    return created >= startDate && created <= endDate
  }).length
}

/**
 * Calculate contacts by city
 */
export function calculateContactsByCity(contacts: Contact[]): Record<string, number> {
  const byCity: Record<string, number> = {}

  contacts.forEach(contact => {
    const city = contact.company?.city ?? 'Non spécifié'
    byCity[city] = (byCity[city] ?? 0) + 1
  })

  return byCity
}
