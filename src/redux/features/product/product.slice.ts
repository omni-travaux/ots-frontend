import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { productApi } from '@/services/api/productApi'
import type { CreateProductInput, Product } from './product.types'

export interface ProductState {
  data: Product[]
  isLoading: boolean
  isSaving: boolean
  error: string | null
}

const initialState: ProductState = {
  data: [],
  isLoading: false,
  isSaving: false,
  error: null,
}

export const fetchProducts = createAsyncThunk<Product[], void, { rejectValue: string }>(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    try {
      return await productApi.fetchProducts()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to fetch products'
      return rejectWithValue(message)
    }
  }
)

export const createProduct = createAsyncThunk<Product, CreateProductInput, { rejectValue: string }>(
  'products/createProduct',
  async (payload, { rejectWithValue }) => {
    try {
      return await productApi.createProduct(payload)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to create product'
      return rejectWithValue(message)
    }
  }
)

export const updateProduct = createAsyncThunk<
  Product,
  { id: string; payload: CreateProductInput },
  { rejectValue: string }
>('products/updateProduct', async ({ id, payload }, { rejectWithValue }) => {
  try {
    return await productApi.updateProduct(id, payload)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to update product'
    return rejectWithValue(message)
  }
})

export const deleteProduct = createAsyncThunk<string, string, { rejectValue: string }>(
  'products/deleteProduct',
  async (id, { rejectWithValue }) => {
    try {
      await productApi.deleteProduct(id)
      return id
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to delete product'
      return rejectWithValue(message)
    }
  }
)

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearProductError: state => {
      state.error = null
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchProducts.pending, state => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false
        state.data = action.payload
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload ?? action.error.message ?? 'Unable to fetch products'
      })

      .addCase(createProduct.pending, state => {
        state.isSaving = true
        state.error = null
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.isSaving = false
        state.data = [action.payload, ...state.data]
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload ?? action.error.message ?? 'Unable to create product'
      })

      .addCase(updateProduct.pending, state => {
        state.isSaving = true
        state.error = null
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.isSaving = false
        const index = state.data.findIndex(p => p.id === action.payload.id)
        if (index !== -1) {
          state.data[index] = action.payload
        }
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload ?? action.error.message ?? 'Unable to update product'
      })

      .addCase(deleteProduct.pending, state => {
        state.isSaving = true
        state.error = null
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.isSaving = false
        state.data = state.data.filter(p => p.id !== action.payload)
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload ?? action.error.message ?? 'Unable to delete product'
      })
  },
})

export const { clearProductError } = productSlice.actions
export const productReducer = productSlice.reducer
