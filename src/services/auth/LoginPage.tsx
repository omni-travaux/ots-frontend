import React, { useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { getErpLogoUrl } from '../../constants/erpBrand'
import { useAuth } from './AuthContext'

export const LoginPage: React.FC = () => {
  const { login, isAuthenticated, isLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const from = (location.state as { from?: string })?.from ?? '/dashboard'

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      void navigate(from, { replace: true })
    }
  }, [isAuthenticated, isLoading, navigate, from])

  const handleLogin = async () => {
    try {
      await login(from)
    } catch (error) {
      console.error('Login failed:', error)
    }
  }

  if (isLoading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ height: '100vh', backgroundColor: 'var(--bs-body-bg)' }}
      >
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  return (
    <div
      className="authentication-background position-relative"
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-xxl-4 col-xl-5 col-lg-5 col-md-6 col-sm-8 col-12">
            <div className="card custom-card overflow-hidden">
              <div className="card-body p-5">
                <div className="text-center mb-4">
                  <img
                    src={getErpLogoUrl()}
                    alt="Omni Travaux & Solution"
                    className="mb-4"
                    style={{ height: '50px', width: 'auto', objectFit: 'contain' }}
                  />
                  <h4 className="fw-semibold mb-2">Welcome to OTS ERP</h4>
                  <p className="text-muted fs-14">Sign in to access your account</p>
                </div>

                <div className="d-grid gap-3">
                  <button
                    type="button"
                    className="btn btn-primary btn-lg"
                    onClick={handleLogin}
                    disabled={isLoading}
                  >
                    <i className="ri-login-box-line me-2"></i>
                    Sign In with SSO
                  </button>
                </div>

                <div className="text-center mt-4">
                  <p className="text-muted fs-12 mb-0">
                    Secure authentication powered by OpenID Connect
                  </p>
                </div>
              </div>
            </div>

            <div className="text-center mt-3">
              <p className="text-muted fs-12">
                © {new Date().getFullYear()} OTS ERP. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
