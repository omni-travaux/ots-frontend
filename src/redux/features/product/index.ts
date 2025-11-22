export { fetchProducts, createProduct, updateProduct, deleteProduct } from './product.slice'
export { productReducer } from './product.slice'

export type {
  Product,
  ProductUnit,
  ProductCategory,
  ProductKind,
  ProductSupplier,
  CreateProductInput,
  ProductMeta,
  PackageItem,
} from './product.types'
