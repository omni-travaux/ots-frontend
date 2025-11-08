import { configureStore } from '@reduxjs/toolkit'
import { productReducer } from './slices/productSlice.ts'
import { cardProducer } from './slices/cartSlice.ts'
import { useDispatch } from 'react-redux'
import { contactReducer } from '@redux/slices/ClientSlice.ts'

export const store = configureStore({
  reducer: {
    product: productReducer,
    card: cardProducer,
    contacts: contactReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
