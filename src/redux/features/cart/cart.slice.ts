import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Product } from '@redux/features/product'

interface CartItem {
  id: string
  product: Product
  quantity: number
}
export interface CartState {
  items: CartItem[]
}

const initialState: CartState = {
  items: [],
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addCart: (state, action: PayloadAction<CartItem>) => {
      const itemCart = state.items.find(item => item.id === action.payload.id)
      if (itemCart) {
        itemCart.quantity += 1
      } else {
        state.items.push({ ...action.payload, quantity: 1 })
      }
    },
    removeCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.id !== action.payload)
    },
    updateCart: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
      const item = state.items.find(item => item.id === action.payload.id)
      if (item) {
        item.quantity = action.payload.quantity
      }
    },
    clearCart: state => {
      state.items = []
    },
  },
})

export const { addCart, removeCart, updateCart, clearCart } = cartSlice.actions
export const cardProducer = cartSlice.reducer
