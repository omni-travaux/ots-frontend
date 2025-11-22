/**
 * Validation utilities for Product module
 */

import type { Product } from '@redux/features/product'

/**
 * Validate product reference format
 */
export function isValidReference(reference: string): boolean {
  const pattern = /^(PRD|SRV|PKG)-\d+$/
  return pattern.test(reference)
}

/**
 * Validate product price
 */
export function isValidPrice(price: number): boolean {
  return price >= 0 && !isNaN(price)
}

/**
 * Validate product stock level
 */
export function isValidStock(stock: number): boolean {
  return stock >= 0 && Number.isInteger(stock)
}

/**
 * Check if product can be deleted
 */
export function canDeleteProduct(_product: Product): boolean {
  // Add business logic: check if product is used in quotes, invoices, etc.
  // For now, any product can be deleted
  return true
}

/**
 * Check if product can be edited
 */
export function canEditProduct(_product: Product): boolean {
  // Add business logic if needed
  return true
}

/**
 * Check if product is low on stock
 */
export function isLowStock(product: Product): boolean {
  if (!product.meta?.stock || !product.meta?.seuil_alerte) {
    return false
  }
  return product.meta.stock <= product.meta.seuil_alerte
}

/**
 * Validate product form data
 */
export function validateProductData(data: Partial<Product>): {
  valid: boolean
  errors: string[]
} {
  const errors: string[] = []

  if (!data.designation || data.designation.trim() === '') {
    errors.push('La désignation est requise')
  }

  if (data.prix_unitaire_ht !== undefined && !isValidPrice(data.prix_unitaire_ht)) {
    errors.push('Le prix doit être un nombre positif')
  }

  if (data.meta?.stock !== undefined && !isValidStock(data.meta.stock)) {
    errors.push('Le stock doit être un nombre entier positif')
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}
