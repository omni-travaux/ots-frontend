import type {
  CreateProductInput,
  Product,
  ProductCategory,
  ProductKind,
  ProductSupplier,
  ProductUnit,
} from '@/redux/slices/productTypes'

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

const productUnits: ProductUnit[] = [
  { id: 1, code: 'm2', label: 'Mètre carré', type: 'SURFACE' },
  { id: 2, code: 'm3', label: 'Mètre cube', type: 'VOLUME' },
  { id: 3, code: 'kg', label: 'Kilogramme', type: 'WEIGHT' },
  { id: 4, code: 'h', label: 'Heure', type: 'TIME' },
  { id: 5, code: 'u', label: 'Unité', type: 'UNIT' },
  { id: 6, code: 'forfait', label: 'Forfait', type: 'PACKAGE' },
]

const productCategories: ProductCategory[] = [
  { id: 1, name: 'Gros œuvre', type: 'PRODUCT' },
  { id: 2, name: 'Second œuvre', type: 'PRODUCT' },
  { id: 3, name: 'Maçonnerie', type: 'SERVICE' },
  { id: 4, name: 'Plomberie', type: 'SERVICE' },
  { id: 5, name: 'Location matériel', type: 'PACKAGE' },
]

const productSuppliers: ProductSupplier[] = [
  { id: 1, name: 'Point P' },
  { id: 2, name: 'Leroy Merlin Pro' },
  { id: 3, name: 'Gedimat' },
]

const nowIso = () => new Date().toISOString()

const generateId = () =>
  globalThis.crypto?.randomUUID?.() ?? `prod-${Math.random().toString(36).slice(2, 10)}`

const initialProducts: Product[] = [
  {
    id: generateId(),
    reference: 'MAT-GRO-240001',
    designation: 'Ciment gris CEM II/B 32,5 - Sac 25kg',
    type: 'PRODUCT',
    unite: productUnits[2],
    prix_unitaire_ht: 58.5,
    tva_rate: 20,
    categorie: productCategories[0],
    fournisseur: productSuppliers[0],
    description_longue: 'Ciment polyvalent adapté aux travaux de gros œuvre.',
    is_active: true,
    meta: { stock: 320, seuil_alerte: 50, poids: 25 },
    created_at: nowIso(),
    updated_at: nowIso(),
  },
  {
    id: generateId(),
    reference: 'SRV-MAO-240045',
    designation: 'Equipe maçonnerie - intervention journée',
    type: 'SERVICE',
    unite: productUnits[3],
    prix_unitaire_ht: 1200,
    tva_rate: 20,
    categorie: productCategories[2],
    fournisseur: null,
    description_longue: 'Equipe de 3 maçons qualifiés pour interventions structurelles.',
    is_active: true,
    meta: { temps_execution: 8, competence_requise: 'Maçon confirmé' },
    created_at: nowIso(),
    updated_at: nowIso(),
  },
  {
    id: generateId(),
    reference: 'PKG-LOC-240078',
    designation: 'Pack location échafaudage + transport',
    type: 'PACKAGE',
    unite: productUnits[5],
    prix_unitaire_ht: 950,
    tva_rate: 20,
    categorie: productCategories[4],
    fournisseur: productSuppliers[1],
    description_longue: 'Location 7 jours avec montage/démontage inclus.',
    is_active: false,
    meta: { coefficient: 1.15 },
    created_at: nowIso(),
    updated_at: nowIso(),
  },
]

let productStore: Product[] = [...initialProducts]

const resolveUnit = (id: number) => {
  const unit = productUnits.find(item => item.id === id)
  if (!unit) throw new Error('Unit not found')
  return unit
}

const resolveCategory = (id: number | null) => {
  if (id == null) return null
  const category = productCategories.find(item => item.id === id)
  if (!category) throw new Error('Category not found')
  return category
}

const resolveSupplier = (id: number | null) => {
  if (id == null) return null
  const supplier = productSuppliers.find(item => item.id === id)
  if (!supplier) throw new Error('Supplier not found')
  return supplier
}

const sanitizeMeta = (input: CreateProductInput['meta']) => {
  if (!input) return null
  const entries = Object.entries(input).filter(([, value]) => value !== undefined && value !== null)
  if (entries.length === 0) return null
  const meta: Record<string, unknown> = {}
  entries.forEach(([key, value]) => {
    meta[key] = value
  })
  return meta as CreateProductInput['meta']
}

export const productApi = {
  async fetchProducts(): Promise<Product[]> {
    await wait(400)
    return JSON.parse(JSON.stringify(productStore)) as Product[]
  },
  async createProduct(input: CreateProductInput): Promise<Product> {
    await wait(500)

    const now = nowIso()
    const unit = resolveUnit(input.unite_id)
    const category = resolveCategory(input.categorie_id)
    const supplier = resolveSupplier(input.fournisseur_id)

    const product: Product = {
      id: generateId(),
      reference: input.reference,
      designation: input.designation,
      type: input.type,
      unite: unit,
      prix_unitaire_ht: input.prix_unitaire_ht,
      tva_rate: input.tva_rate,
      categorie: category,
      fournisseur: supplier,
      description_longue: input.description_longue,
      is_active: input.is_active,
      meta: sanitizeMeta(input.meta),
      package_items: input.package_items,
      created_at: now,
      updated_at: now,
    }

    productStore = [product, ...productStore]
    return JSON.parse(JSON.stringify(product)) as Product
  },
  async updateProduct(id: string, input: CreateProductInput): Promise<Product> {
    await wait(500)

    const index = productStore.findIndex(p => p.id === id)
    if (index === -1) {
      throw new Error('Product not found')
    }

    const unit = resolveUnit(input.unite_id)
    const category = resolveCategory(input.categorie_id)
    const supplier = resolveSupplier(input.fournisseur_id)

    const updatedProduct: Product = {
      ...productStore[index],
      reference: input.reference,
      designation: input.designation,
      type: input.type,
      unite: unit,
      prix_unitaire_ht: input.prix_unitaire_ht,
      tva_rate: input.tva_rate,
      categorie: category,
      fournisseur: supplier,
      description_longue: input.description_longue,
      is_active: input.is_active,
      meta: sanitizeMeta(input.meta),
      package_items: input.package_items,
      updated_at: nowIso(),
    }

    productStore[index] = updatedProduct
    return JSON.parse(JSON.stringify(updatedProduct)) as Product
  },
  async deleteProduct(id: string): Promise<void> {
    await wait(300)
    const index = productStore.findIndex(p => p.id === id)
    if (index === -1) {
      throw new Error('Product not found')
    }
    productStore = productStore.filter(p => p.id !== id)
  },
}

export const productLookups = {
  units: productUnits,
  categories: productCategories,
  suppliers: productSuppliers,
}

export const productReferencePrefixes: Record<ProductKind, string> = {
  PRODUCT: 'MAT',
  SERVICE: 'SRV',
  PACKAGE: 'PKG',
}
