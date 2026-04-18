import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRoles?: string[]
  fallback?: React.ReactNode
}

const LoadingSpinner: React.FC = () => (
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
      <p className="mt-3 text-muted">Verifying authentication...</p>
    </div>
  </div>
)

const AccessDenied: React.FC = () => (
  <div
    className="d-flex justify-content-center align-items-center"
    style={{ height: '100vh', backgroundColor: 'var(--bs-body-bg)' }}
  >
    <div className="text-center">
      <div className="mb-4">
        <i className="ri-lock-line" style={{ fontSize: '4rem', color: 'var(--bs-danger)' }}></i>
      </div>
      <h2 className="mb-3">Access Denied</h2>
      <p className="text-muted mb-4">
        You don't have permission to access this page.
        <br />
        Please contact your administrator if you believe this is an error.
      </p>
      <a href="/dashboard" className="btn btn-primary">
        Go to Dashboard
      </a>
    </div>
  </div>
)

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRoles,
  fallback,
}) => {
  const { isAuthenticated, isLoading, hasAnyRole } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return fallback ?? <LoadingSpinner />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (requiredRoles && requiredRoles.length > 0) {
    if (!hasAnyRole(requiredRoles)) {
      return <AccessDenied />
    }
  }

  return <>{children}</>
}

interface RequireRoleProps {
  roles: string[]
  children: React.ReactNode
  fallback?: React.ReactNode
}

export const RequireRole: React.FC<RequireRoleProps> = ({ roles, children, fallback = null }) => {
  const { hasAnyRole, isAuthenticated } = useAuth()

  if (!isAuthenticated || !hasAnyRole(roles)) {
    return <>{fallback}</>
  }

  return <>{children}</>
}

import { type Action, type Resource, getRequiredRoles } from './permissions'

interface CanProps {
  do: Action
  on: Resource
  children: React.ReactNode
  fallback?: React.ReactNode
}

export const Can: React.FC<CanProps> = ({
  do: action,
  on: resource,
  children,
  fallback = null,
}) => {
  const { hasAnyRole, isAuthenticated } = useAuth()

  const requiredRoles = getRequiredRoles(action, resource)

  if (!isAuthenticated || !hasAnyRole(requiredRoles)) {
    return <>{fallback}</>
  }

  return <>{children}</>
}

export const AdminOnly: React.FC<{ children: React.ReactNode; fallback?: React.ReactNode }> = ({
  children,
  fallback = null,
}) => (
  <RequireRole roles={['admin']} fallback={fallback}>
    {children}
  </RequireRole>
)

export const ManagerOnly: React.FC<{ children: React.ReactNode; fallback?: React.ReactNode }> = ({
  children,
  fallback = null,
}) => (
  <RequireRole roles={['admin', 'manager']} fallback={fallback}>
    {children}
  </RequireRole>
)
