import React, { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { authService } from './oidcService'
import { useAuth } from './AuthContext'

/**
 * OIDC Callback Handler Component
 * Handles the redirect from the OIDC provider after login
 */
export const AuthCallback: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState<string | null>(null)
  const { refreshUser } = useAuth()

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Handle the callback from OIDC provider
        await authService.handleCallback()

        // Sync the new token into AuthProvider state before navigating,
        // otherwise ProtectedRoute sees isAuthenticated=false and sends
        // the user back to /login.
        await refreshUser()

        // Get the return URL from state or default to dashboard
        const returnUrl = authService.getReturnUrl()

        // Redirect to the original destination
        navigate(returnUrl, { replace: true })
      } catch (err) {
        console.error('[AuthCallback] Error:', err)
        setError(err instanceof Error ? err.message : 'Authentication failed')
      }
    }

    // Only process if we have a code in the URL
    const params = new URLSearchParams(location.search)
    if (params.has('code')) {
      void handleCallback()
    } else if (params.has('error')) {
      setError(params.get('error_description') ?? params.get('error') ?? 'Authentication failed')
    } else {
      // No code or error, redirect to login
      navigate('/login', { replace: true })
    }
  }, [navigate, location, refreshUser])

  if (error) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ height: '100vh', backgroundColor: 'var(--bs-body-bg)' }}
      >
        <div className="text-center">
          <div className="mb-4">
            <i
              className="ri-error-warning-line"
              style={{ fontSize: '4rem', color: 'var(--bs-danger)' }}
            ></i>
          </div>
          <h2 className="mb-3">Authentication Error</h2>
          <p className="text-muted mb-4">{error}</p>
          <button className="btn btn-primary" onClick={() => navigate('/login', { replace: true })}>
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      className="d-flex justify-content-center align-items-center"
      style={{ height: '100vh', backgroundColor: 'var(--bs-body-bg)' }}
    >
      <div className="text-center">
        <div
          className="spinner-border text-primary"
          role="status"
          style={{ width: '3rem', height: '3rem' }}
        >
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3 text-muted">Completing sign in...</p>
      </div>
    </div>
  )
}

export default AuthCallback
