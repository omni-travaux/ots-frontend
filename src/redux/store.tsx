import { configureStore } from '@reduxjs/toolkit'
import { productReducer } from '@redux/features/product'
import { cardProducer } from './features/cart/cart.slice'
import { useDispatch } from 'react-redux'
import { clientReducer } from '@redux/features/client'
import { settingsReducer } from '@redux/features/settings'
import { quoteReducer } from './features/quote'
import { projectReducer } from './features/project'
import { invoiceReducer } from './features/invoice'
import { expenseReducer } from './features/expense'
import { reportReducer } from './features/report'
import { notificationReducer } from './features/notification'
import { userReducer } from './features/user'
import { planningReducer } from './features/planning'
import { ticketReducer } from './features/ticket'

export const store = configureStore({
  reducer: {
    product: productReducer,
    card: cardProducer,
    clients: clientReducer,
    settings: settingsReducer,
    quotes: quoteReducer,
    projects: projectReducer,
    invoices: invoiceReducer,
    expenses: expenseReducer,
    reports: reportReducer,
    notifications: notificationReducer,
    users: userReducer,
    plannings: planningReducer,
    tickets: ticketReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
