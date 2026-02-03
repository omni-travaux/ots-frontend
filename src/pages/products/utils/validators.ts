import type { Product } from '@redux/features/product'

export function isValidReference(reference: string): boolean {
  const pattern = /^(PRD|SRV|PKG)-\d+$/
  return pattern.test(reference)
}

export function isValidPrice(price: number): boolean {
  return price >= 0 && !isNaN(price)
}

export function isValidStock(stock: number): boolean {
  return stock >= 0 && Number.isInteger(stock)
}

export function canDeleteProduct(_product: Product): boolean {
  return true
}

export function canEditProduct(_product: Product): boolean {
  return true
}

export function isLowStock(product: Product): boolean {
  if (!product.meta?.stock || !product.meta?.seuil_alerte) {
    return false
  }
  return product.meta.stock <= product.meta.seuil_alerte
}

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
