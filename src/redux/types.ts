import type { ProductState } from './slices/productSlice.ts'
import type { CartState } from './slices/cartSlice.ts'
import type { ContactState } from '@redux/slices/ClientSlice.ts'

export interface appState {
  them: string
}

interface RootState {
  appState: appState
  productState: ProductState
  cardState: CartState
  contacts: ContactState
}

export type RootStateType = RootState
