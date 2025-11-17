export type ProductKind = 'PRODUCT' | 'SERVICE' | 'PACKAGE'

export interface ProductUnit {
  id: number
  code: string
  label: string
  type: string
}

export interface ProductCategory {
  id: number
  name: string
  type: string
}

export interface ProductSupplier {
  id: number
  name: string
}

export interface ProductMeta {
  stock?: number
  seuil_alerte?: number
  poids?: number
  dimensions?: string
  temps_execution?: number
  competence_requise?: string
  coefficient?: number
}

export interface PackageItem {
  product_id: number
  quantity: number
}

export interface CreateProductInput {
  reference: string
  designation: string
  type: ProductKind
  unite_id: number
  prix_unitaire_ht: number
  tva_rate: number
  categorie_id: number | null
  fournisseur_id: number | null
  description_longue?: string
  is_active: boolean
  meta?: ProductMeta | null
  package_items?: PackageItem[]
}

export interface Product {
  id: string
  reference: string
  designation: string
  type: ProductKind
  unite: ProductUnit
  prix_unitaire_ht: number
  tva_rate: number
  categorie: ProductCategory | null
  fournisseur: ProductSupplier | null
  description_longue?: string
  is_active: boolean
  meta?: ProductMeta | null
  package_items?: PackageItem[]
  created_at: string
  updated_at: string
}
