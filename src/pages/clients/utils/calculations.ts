/**
 * Calculation utilities for Client module
 */

import type { Client } from '@redux/features/client'
import { isCompleteClient } from './validators'

/**
 * Calculate total number of clients by type (based on whether they have a company)
 */
export function calculateClientsByType(clients: Client[]): {
  withCompany: number
  individual: number
  total: number
} {
  const stats = {
    withCompany: 0,
    individual: 0,
    total: clients.length,
  }

  clients.forEach(contact => {
    if (contact.company?.name) {
      stats.withCompany++
    } else {
      stats.individual++
    }
  })

  return stats
}

/**
 * Calculate clients with complete information
 */
export function calculateCompleteClients(clients: Client[]): number {
  return clients.filter(client => isCompleteClient(client)).length
}

/**
 * Calculate clients created in period
 */
export function calculateClientsInPeriod(
  clients: Client[],
  startDate: Date,
  endDate: Date
): number {
  return clients.filter(contact => {
    const created = new Date(contact.createdAt ?? '')
    return created >= startDate && created <= endDate
  }).length
}

/**
 * Calculate clients by city
 */
export function calculateClientsByCity(clients: Client[]): Record<string, number> {
  const byCity: Record<string, number> = {}

  clients.forEach(contact => {
    const city = contact.company?.city ?? 'Non spécifié'
    byCity[city] = (byCity[city] ?? 0) + 1
  })

  return byCity
}
