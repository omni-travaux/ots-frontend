import '@ant-design/v5-patch-for-react-19'

import { Fragment, lazy, Suspense } from 'react'
import ReactDOM from 'react-dom/client'
import './index.scss'
import { BrowserRouter, Route, Routes } from 'react-router-dom'

const App = lazy(() => import('./pages/App.tsx'))
const AuthenticationLayout = lazy(() => import('./pages/authenticationlayout.tsx'))
const Error404 = lazy(() => import('./pages/error/NotFoundPage.tsx'))

import { Provider } from 'react-redux'
import RootWrapper from './pages/Rootwrapper.tsx'
import { store } from './redux/store.tsx'
import { RouteData } from './shared/data/routingdata.tsx'
import { AuthProvider, ProtectedRoute, AuthCallback, LoginPage } from './services/auth'

// Loading component for Suspense
const Loading = () => (
  <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
    <div className="spinner-border text-primary" role="status">
      <span className="visually-hidden">Loading...</span>
    </div>
  </div>
)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <Fragment>
    <Provider store={store}>
      <AuthProvider>
        <RootWrapper>
          <BrowserRouter>
            <Suspense fallback={<Loading />}>
              <Routes>
                {/* Public routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/callback" element={<AuthCallback />} />

                {/* Protected application routes */}
                <Route
                  path={import.meta.env.BASE_URL}
                  element={
                    <ProtectedRoute>
                      <App />
                    </ProtectedRoute>
                  }
                >
                  {RouteData.map(idx => (
                    <Route key={idx.id} path={idx.path} element={idx.element} />
                  ))}
                </Route>

                {/* Error routes */}
                <Route path={import.meta.env.BASE_URL} element={<AuthenticationLayout />}>
                  <Route path="*" element={<Error404 />} />
                  <Route
                    path={`${import.meta.env.BASE_URL}pages/authentication/error/404-error`}
                    element={<Error404 />}
                  />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
        </RootWrapper>
      </AuthProvider>
    </Provider>
  </Fragment>
)
