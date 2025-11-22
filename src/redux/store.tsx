import { configureStore } from '@reduxjs/toolkit'
import { productReducer } from '@redux/features/product'
import { cardProducer } from './features/cart/cart.slice'
import { useDispatch } from 'react-redux'
import { contactReducer } from './features/client/client.slice'
import { settingsReducer } from '@redux/features/settings'
import { quoteReducer } from './features/quote'

export const store = configureStore({
  reducer: {
    product: productReducer,
    card: cardProducer,
    contacts: contactReducer,
    settings: settingsReducer,
    quotes: quoteReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
