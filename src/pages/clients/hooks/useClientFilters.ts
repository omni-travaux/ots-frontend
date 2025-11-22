/**
 * Custom hook for client filtering and sorting
 */

import { useState, useCallback, useMemo } from 'react'
import type { Contact } from '@redux/features/client'

export type SortKey = 'recent' | 'name' | 'company'

export interface ClientFilters {
  search?: string
  source?: string
  hasCompany?: boolean
}

export function useClientFilters(contacts: Contact[], initialFilters: ClientFilters = {}) {
  const [filters, setFilters] = useState<ClientFilters>(initialFilters)
  const [sortKey, setSortKey] = useState<SortKey>('recent')

  const updateFilter = useCallback(<K extends keyof ClientFilters>(
    key: K,
    value: ClientFilters[K]
  ) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }, [])

  const updateFilters = useCallback((newFilters: Partial<ClientFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }, [])

  const clearFilters = useCallback(() => {
    setFilters({})
  }, [])

  const resetFilters = useCallback(() => {
    setFilters(initialFilters)
  }, [initialFilters])

  const hasActiveFilters = useCallback(() => {
    return Object.keys(filters).length > 0
  }, [filters])

  const sortedAndFilteredContacts = useMemo(() => {
    // First, sort
    const sorted = [...contacts]
    const sorters: Record<SortKey, (a: Contact, b: Contact) => number> = {
      recent: (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      name: (a, b) => a.name.localeCompare(b.name),
      company: (a, b) => (a.company?.name ?? '').localeCompare(b.company?.name ?? ''),
    }
    sorted.sort(sorters[sortKey])

    // Then, filter
    const query = filters.search?.trim().toLowerCase()
    if (!query && !filters.source && filters.hasCompany === undefined) {
      return sorted
    }

    return sorted.filter(contact => {
      // Search filter
      if (query) {
        const nameMatch = (contact.name ?? '').toLowerCase().includes(query)
        const emailMatch = (contact.email ?? '').toLowerCase().includes(query)
        const phoneMatch = (contact.phone ?? '').toLowerCase().includes(query)
        const companyName = contact.company?.name ?? ''
        const companyMatch = companyName.toLowerCase().includes(query)
        if (!nameMatch && !emailMatch && !phoneMatch && !companyMatch) {
          return false
        }
      }

      // Source filter
      if (filters.source && contact.source !== filters.source) {
        return false
      }

      // Company filter
      if (filters.hasCompany !== undefined) {
        const hasCompany = !!contact.company?.name
        if (hasCompany !== filters.hasCompany) {
          return false
        }
      }

      return true
    })
  }, [contacts, sortKey, filters])

  return {
    filters,
    sortKey,
    setSortKey,
    updateFilter,
    updateFilters,
    clearFilters,
    resetFilters,
    hasActiveFilters,
    sortedAndFilteredContacts,
  }
}
