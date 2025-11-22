/**
 * Calculation utilities for Product module
 */

import type { Product } from '@redux/features/product'

/**
 * Calculate price with VAT
 */
export function calculatePriceTTC(priceHT: number, vatRate: number): number {
  return priceHT * (1 + vatRate / 100)
}

/**
 * Calculate VAT amount
 */
export function calculateVAT(priceHT: number, vatRate: number): number {
  return priceHT * (vatRate / 100)
}

/**
 * Calculate total stock value
 */
export function calculateStockValue(products: Product[]): number {
  return products.reduce((total, product) => {
    const stock = product.meta?.stock || 0
    return total + stock * product.prix_unitaire_ht
  }, 0)
}

/**
 * Calculate total inventory count
 */
export function calculateTotalStock(products: Product[]): number {
  return products.reduce((total, product) => {
    return total + (product.meta?.stock || 0)
  }, 0)
}

/**
 * Calculate products needing restock
 */
export function getProductsNeedingRestock(products: Product[]): Product[] {
  return products.filter(product => {
    if (!product.meta?.stock || !product.meta?.seuil_alerte) {
      return false
    }
    return product.meta.stock <= product.meta.seuil_alerte
  })
}

/**
 * Calculate average price by type
 */
export function calculateAveragePriceByType(
  products: Product[],
  type: 'PRODUCT' | 'SERVICE' | 'PACKAGE'
): number {
  const filtered = products.filter(p => p.type === type)
  if (filtered.length === 0) return 0

  const total = filtered.reduce((sum, p) => sum + p.prix_unitaire_ht, 0)
  return total / filtered.length
}
