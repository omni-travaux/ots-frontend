import { configureStore } from '@reduxjs/toolkit'
import { productReducer } from '@redux/features/product'
import { cardProducer } from './features/cart/cart.slice'
import { useDispatch } from 'react-redux'
import { clientReducer } from '@redux/features/client'
import { settingsReducer } from '@redux/features/settings'
import { quoteReducer } from './features/quote'
import { projectReducer } from './features/project'

export const store = configureStore({
  reducer: {
    product: productReducer,
    card: cardProducer,
    clients: clientReducer,
    settings: settingsReducer,
    quotes: quoteReducer,
    projects: projectReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
