/**
 * Custom hook for product filtering
 */

import { useState, useCallback } from 'react'
import type { ProductKind } from '@redux/features/product'

export interface ProductFilters {
  search?: string
  type?: ProductKind | 'ALL'
  isActive?: boolean | 'ALL'
  categoryId?: number
  supplierId?: number
}

export function useProductFilters(initialFilters: ProductFilters = {}) {
  const [filters, setFilters] = useState<ProductFilters>(initialFilters)

  const updateFilter = useCallback(
    <K extends keyof ProductFilters>(key: K, value: ProductFilters[K]) => {
      setFilters(prev => ({ ...prev, [key]: value }))
    },
    []
  )

  const updateFilters = useCallback((newFilters: Partial<ProductFilters>) => {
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

  return {
    filters,
    updateFilter,
    updateFilters,
    clearFilters,
    resetFilters,
    hasActiveFilters,
  }
}
