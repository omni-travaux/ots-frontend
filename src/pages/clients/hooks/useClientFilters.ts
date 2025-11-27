import { useState, useCallback, useMemo } from 'react'
import type { Client } from '@redux/features/client'

export type SortKey = 'recent' | 'name' | 'company'

export interface ClientFilters {
  search?: string
  source?: string
  hasCompany?: boolean
}

export function useClientFilters(clients: Client[], initialFilters: ClientFilters = {}) {
  const [filters, setFilters] = useState<ClientFilters>(initialFilters)
  const [sortKey, setSortKey] = useState<SortKey>('recent')

  const updateFilter = useCallback(
    <K extends keyof ClientFilters>(key: K, value: ClientFilters[K]) => {
      setFilters(prev => ({ ...prev, [key]: value }))
    },
    []
  )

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

  const sortedAndFilteredClients = useMemo(() => {
    const sorted = [...clients]
    const sorters: Record<SortKey, (a: Client, b: Client) => number> = {
      recent: (a, b) =>
        a.createdAt && b.createdAt
          ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          : 0,
      name: (a, b) => a.name.localeCompare(b.name),
      company: (a, b) => (a.company?.name ?? '').localeCompare(b.company?.name ?? ''),
    }
    sorted.sort(sorters[sortKey])

    // Then, filter
    const query = filters.search?.trim().toLowerCase()
    if (!query && !filters.source && filters.hasCompany === undefined) {
      return sorted
    }

    return sorted.filter(client => {
      // Search filter
      if (query) {
        const nameMatch = (client.name ?? '').toLowerCase().includes(query)
        const emailMatch = (client.email ?? '').toLowerCase().includes(query)
        const phoneMatch = (client.contact?.phone ?? '').toLowerCase().includes(query)
        const companyName = client.company?.name ?? ''
        const companyMatch = companyName.toLowerCase().includes(query)
        if (!nameMatch && !emailMatch && !phoneMatch && !companyMatch) {
          return false
        }
      }

      if (filters.hasCompany !== undefined) {
        const hasCompany = Object.keys(client.company ?? {}).length > 0
        if (hasCompany !== filters.hasCompany) {
          return false
        }
      }

      return true
    })
  }, [clients, sortKey, filters])

  return {
    filters,
    sortKey,
    setSortKey,
    updateFilter,
    updateFilters,
    clearFilters,
    resetFilters,
    hasActiveFilters,
    sortedAndFilteredClients,
  }
}
