import { lazy } from 'react'
import SettingsComponent from '@pages/settings/SettingsPage'

const Dashboard = lazy(() => import('@pages/dashboard/DashboardPage'))
const Projects = lazy(() => import('@pages/projects/ProjectsPage'))
const ProjectDetailsPage = lazy(() => import('@pages/projects/ProjectDetailsPage'))
const PlanningEditorPage = lazy(() => import('@pages/projects/planning/PlanningEditorPage'))
const QuoteListPage = lazy(() => import('@pages/quotes/QuoteListPage'))
const QuoteCreatePage = lazy(() => import('@pages/quotes/QuoteCreatePage'))
const QuoteEditPage = lazy(() => import('@pages/quotes/QuoteEditPage'))
const QuoteDetailsPage = lazy(() => import('@pages/quotes/QuoteDetailsPage'))
const InvoicesComponent = lazy(() => import('@pages/invoices/InvoiceListPage'))
const InvoiceDetailsPage = lazy(() => import('@pages/invoices/InvoiceDetailsPage'))
const ClientComponent = lazy(() => import('@pages/clients/ClientListPage'))
const ClientDetailsPage = lazy(() => import('@pages/clients/ClientDetailsPage'))
const SupplierComponent = lazy(() => import('@pages/suppliers/SupplierListPage'))
const ProductListPage = lazy(() => import('@pages/products/ProductListPage'))
const ProductCreatePage = lazy(() => import('@pages/products/ProductCreatePage'))
const ProductEditPage = lazy(() => import('@pages/products/ProductEditPage'))
const ProductDetailsPage = lazy(() => import('@pages/products/ProductDetailsPage'))
const FinanceListPage = lazy(() => import('@pages/finance/FinanceListPage'))
const ReportsPage = lazy(() => import('@pages/reports/ReportsPage'))
const UsersPage = lazy(() => import('@pages/users/UsersPage'))
const SupportPage = lazy(() => import('@pages/support/SupportPage'))

export const RouteData = [
  { id: 1, path: `${import.meta.env.BASE_URL}dashboard`, element: <Dashboard /> },
  { id: 2, path: `${import.meta.env.BASE_URL}projects`, element: <Projects /> },
  { id: 18, path: `${import.meta.env.BASE_URL}projects/:id`, element: <ProjectDetailsPage /> },
  {
    id: 19,
    path: `${import.meta.env.BASE_URL}projects/:projectId/planning/:planningId/edit`,
    element: <PlanningEditorPage />,
  },
  { id: 3, path: `${import.meta.env.BASE_URL}devis`, element: <QuoteListPage /> },
  { id: 4, path: `${import.meta.env.BASE_URL}factures`, element: <InvoicesComponent /> },
  { id: 17, path: `${import.meta.env.BASE_URL}factures/:id`, element: <InvoiceDetailsPage /> },
  { id: 5, path: `${import.meta.env.BASE_URL}clients`, element: <ClientComponent /> },
  { id: 19, path: `${import.meta.env.BASE_URL}clients/:id`, element: <ClientDetailsPage /> },
  { id: 7, path: `${import.meta.env.BASE_URL}fournisseurs`, element: <SupplierComponent /> },
  { id: 8, path: `${import.meta.env.BASE_URL}produits`, element: <ProductListPage /> },
  { id: 14, path: `${import.meta.env.BASE_URL}produits/create`, element: <ProductCreatePage /> },
  { id: 15, path: `${import.meta.env.BASE_URL}produits/edit/:id`, element: <ProductEditPage /> },
  {
    id: 16,
    path: `${import.meta.env.BASE_URL}produits/details/:id`,
    element: <ProductDetailsPage />,
  },
  { id: 9, path: `${import.meta.env.BASE_URL}depenses`, element: <FinanceListPage /> },
  { id: 20, path: `${import.meta.env.BASE_URL}rapports`, element: <ReportsPage /> },
  { id: 21, path: `${import.meta.env.BASE_URL}utilisateurs`, element: <UsersPage /> },
  { id: 22, path: `${import.meta.env.BASE_URL}support`, element: <SupportPage /> },
  { id: 10, path: `${import.meta.env.BASE_URL}parametres`, element: <SettingsComponent /> },
  { id: 11, path: `${import.meta.env.BASE_URL}devis/create`, element: <QuoteCreatePage /> },
  { id: 12, path: `${import.meta.env.BASE_URL}devis/edit/:id`, element: <QuoteEditPage /> },
  { id: 13, path: `${import.meta.env.BASE_URL}devis/:id`, element: <QuoteDetailsPage /> },
]
