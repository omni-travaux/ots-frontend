import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

// Define the Product type
export interface Product {
  id: string
  name: string
  price: number
  // Add any other product properties here
}

export interface ProductState {
  data: Product[]
  isLoading: boolean
  error: string | null
}

const initialState: ProductState = {
  data: [],
  isLoading: false,
  error: null,
}

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setProducts: (state, action: PayloadAction<Product[]>) => {
      state.data = action.payload
    },
    // Example for handling loading/error states for API calls
    fetchProductsStart: state => {
      state.isLoading = true
      state.error = null
    },
    fetchProductsSuccess: (state, action: PayloadAction<Product[]>) => {
      state.isLoading = false
      state.data = action.payload
    },
    fetchProductsFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false
      state.error = action.payload
    },
  },
})

export const { setProducts, fetchProductsStart, fetchProductsSuccess, fetchProductsFailure } =
  productSlice.actions
export const productReducer = productSlice.reducer
