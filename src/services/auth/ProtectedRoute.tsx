import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRoles?: string[]
  fallback?: React.ReactNode
}

/**
 * Loading spinner component
 */
const LoadingSpinner: React.FC = () => (
  <div
    className="d-flex justify-content-center align-items-center"
    style={{ height: '100vh', backgroundColor: 'var(--bs-body-bg)' }}
  >
    <div className="text-center">
      <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
        <span className="visually-hidden">Loading...</span>
      </div>
      <p className="mt-3 text-muted">Verifying authentication...</p>
    </div>
  </div>
)

/**
 * Access denied component
 */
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

/**
 * Protected Route Component
 * Wraps routes that require authentication and optionally specific roles
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRoles,
  fallback,
}) => {
  const { isAuthenticated, isLoading, hasAnyRole } = useAuth()
  const location = useLocation()

  // Show loading state while checking authentication
  if (isLoading) {
    return fallback ?? <LoadingSpinner />
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    // Store the attempted URL for redirect after login
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  // Check role requirements if specified
  if (requiredRoles && requiredRoles.length > 0) {
    if (!hasAnyRole(requiredRoles)) {
      return <AccessDenied />
    }
  }

  return <>{children}</>
}

/**
 * Role-based wrapper component for conditional rendering
 * Usage: <RequireRole roles={['admin', 'manager']}>...</RequireRole>
 */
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

/**
 * Permission-based wrapper with intuitive API
 * Usage: 
 *   <Can do="edit" on="quotes">...</Can>
 *   <Can do="delete" on="clients">...</Can>
 *   <Can do="manage" on="settings">...</Can>
 */
interface CanProps {
  do: Action
  on: Resource
  children: React.ReactNode
  fallback?: React.ReactNode
}

export const Can: React.FC<CanProps> = ({ do: action, on: resource, children, fallback = null }) => {
  const { hasAnyRole, isAuthenticated } = useAuth()
  
  const requiredRoles = getRequiredRoles(action, resource)
  
  if (!isAuthenticated || !hasAnyRole(requiredRoles)) {
    return <>{fallback}</>
  }

  return <>{children}</>
}

/**
 * Admin only wrapper
 */
export const AdminOnly: React.FC<{ children: React.ReactNode; fallback?: React.ReactNode }> = ({ 
  children, 
  fallback = null 
}) => (
  <RequireRole roles={['admin']} fallback={fallback}>{children}</RequireRole>
)

/**
 * Manager or Admin wrapper
 */
export const ManagerOnly: React.FC<{ children: React.ReactNode; fallback?: React.ReactNode }> = ({ 
  children, 
  fallback = null 
}) => (
  <RequireRole roles={['admin', 'manager']} fallback={fallback}>{children}</RequireRole>
)
