import React, { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { authService } from './oidcService'
import { useAuth } from './AuthContext'

export const AuthCallback: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState<string | null>(null)
  const { refreshUser } = useAuth()

  useEffect(() => {
    const handleCallback = async () => {
      try {
        await authService.handleCallback()

        await refreshUser()

        const returnUrl = authService.getReturnUrl()

        navigate(returnUrl, { replace: true })
      } catch (err) {
        console.error('[AuthCallback] Error:', err)
        setError(err instanceof Error ? err.message : 'Authentication failed')
      }
    }

    const params = new URLSearchParams(location.search)
    if (params.has('code')) {
      void handleCallback()
    } else if (params.has('error')) {
      setError(params.get('error_description') ?? params.get('error') ?? 'Authentication failed')
    } else {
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
