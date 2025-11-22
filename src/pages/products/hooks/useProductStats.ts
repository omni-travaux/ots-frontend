/**
 * Custom hook for product statistics
 */

import { useMemo } from 'react'
import type { Product } from '@redux/features/product'
import {
  calculateStockValue,
  calculateTotalStock,
  getProductsNeedingRestock,
} from '../utils/calculations'

export function useProductStats(products: Product[]) {
  const stats = useMemo(() => {
    const total = products.length
    const active = products.filter(p => p.is_active).length
    const inactive = products.filter(p => !p.is_active).length

    const byType = {
      products: products.filter(p => p.type === 'PRODUCT').length,
      services: products.filter(p => p.type === 'SERVICE').length,
      packages: products.filter(p => p.type === 'PACKAGE').length,
    }

    const stockValue = calculateStockValue(products)
    const totalStock = calculateTotalStock(products)
    const lowStock = getProductsNeedingRestock(products)

    return {
      total,
      active,
      inactive,
      byType,
      stockValue,
      totalStock,
      lowStockCount: lowStock.length,
      lowStockProducts: lowStock,
    }
  }, [products])

  return stats
}
