import { useState, useCallback } from 'react'
import type { QuoteFilters } from '@redux/features/quote'

export function useQuoteFilters(initialFilters: QuoteFilters = {}) {
  const [filters, setFilters] = useState<QuoteFilters>(initialFilters)

  const updateFilter = useCallback((key: keyof QuoteFilters, value: unknown) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }))
  }, [])

  const updateFilters = useCallback((newFilters: Partial<QuoteFilters>) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters,
    }))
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

  return {
    filters,
    updateFilter,
    updateFilters,
    clearFilters,
    resetFilters,
    hasActiveFilters,
  }
}
