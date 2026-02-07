// Auth Service Barrel Export
// Provider-agnostic OpenID Connect authentication

export { authService, type UserProfile, type AuthState } from './oidcService'
export { AuthProvider, useAuth, useUser, useRoles, usePermission } from './AuthContext'
export { ProtectedRoute, RequireRole, Can, AdminOnly, ManagerOnly } from './ProtectedRoute'
export { AuthCallback } from './AuthCallback'
export { LoginPage } from './LoginPage'

// Permission types and utilities
export { 
  type Action, 
  type Resource, 
  permissionMatrix, 
  getRequiredRoles, 
  hasPermission 
} from './permissions'
