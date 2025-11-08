import { lazy } from 'react'
import SettingsComponent from '@components/pages/settings/SettingsComponent.tsx'

const Dashboard = lazy(() => import('@/components/pages/dashboard/Dashboard.tsx'))
const Projects = lazy(() => import('@components/pages/core/projects/Projects.tsx'))
const EstimatesComponent = lazy(
  () => import('@components/pages/core/estimates/EstimatesComponent.tsx')
)
const InvoicesComponent = lazy(
  () => import('@components/pages/core/invoices/InvoicesComponent.tsx')
)
const ClientComponent = lazy(() => import('@components/pages/core/crm/ClientComponent.tsx'))
const SupplierComponent = lazy(() => import('@components/pages/core/crm/SupplierComponent.tsx'))
const OfferingComponents = lazy(() => import('@components/pages/core/offerings/OfferingComponents'))
const FinanceComponents = lazy(() => import('@components/pages/finance/FinanceComponent'))

export const RouteData = [
  { id: 1, path: `${import.meta.env.BASE_URL}dashboard`, element: <Dashboard /> },
  { id: 2, path: `${import.meta.env.BASE_URL}projects`, element: <Projects /> },
  { id: 3, path: `${import.meta.env.BASE_URL}devis`, element: <EstimatesComponent /> },
  { id: 4, path: `${import.meta.env.BASE_URL}factures`, element: <InvoicesComponent /> },
  { id: 5, path: `${import.meta.env.BASE_URL}clients`, element: <ClientComponent /> },
  { id: 7, path: `${import.meta.env.BASE_URL}fournisseurs`, element: <SupplierComponent /> },
  { id: 8, path: `${import.meta.env.BASE_URL}produits`, element: <OfferingComponents /> },
  { id: 9, path: `${import.meta.env.BASE_URL}depenses`, element: <FinanceComponents /> },
  { id: 10, path: `${import.meta.env.BASE_URL}parametres`, element: <SettingsComponent /> },
]
