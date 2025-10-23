import { configureStore } from '@reduxjs/toolkit'
import { productReducer } from './slices/productSlice.ts'
import { cardProducer } from './slices/cartSlice.ts'
import { useDispatch } from 'react-redux'

export const store = configureStore({
  reducer: {
    product: productReducer,
    card: cardProducer,
  },
})

export type AppDispatch = typeof store.dispatch
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
