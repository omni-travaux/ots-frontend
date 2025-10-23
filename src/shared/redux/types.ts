import type { ProductState } from './slices/productSlice.ts'
import type { CartState } from './slices/cartSlice.ts'

export interface appState {
  them: string
}

interface RootState {
  appState: appState
  productState: ProductState
  cardState: CartState
}

export type RootStateType = RootState
