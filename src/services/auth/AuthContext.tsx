import React, { createContext, use, useEffect, useState, useCallback, useMemo } from 'react'
import { authService, type UserProfile, type AuthState } from './oidcService'
import { type Action, type Resource, getRequiredRoles } from './permissions'

interface AuthContextType extends AuthState {
  login: (returnUrl?: string) => Promise<void>
  logout: () => Promise<void>
  hasRole: (role: string) => boolean
  hasAnyRole: (roles: string[]) => boolean
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: React.ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,
    user: null,
    error: null,
  })

  useEffect(() => {
    const initAuth = async () => {
      try {
        const user = await authService.getUser()
        setState({
          isAuthenticated: user !== null,
          isLoading: false,
          user,
          error: null,
        })
      } catch (error) {
        console.error('[AuthProvider] Init error:', error)
        setState({
          isAuthenticated: false,
          isLoading: false,
          user: null,
          error: error instanceof Error ? error.message : 'Authentication initialization failed',
        })
      }
    }

    void initAuth()
  }, [])

  const login = useCallback(async (returnUrl?: string) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }))
      await authService.login(returnUrl)
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Login failed',
      }))
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true }))
      await authService.logout()
    } catch (error) {
      setState({
        isAuthenticated: false,
        isLoading: false,
        user: null,
        error: error instanceof Error ? error.message : 'Logout failed',
      })
    }
  }, [])

  const refreshUser = useCallback(async () => {
    try {
      const user = await authService.getUser()
      setState(prev => ({
        ...prev,
        isAuthenticated: user !== null,
        user,
        error: null,
      }))
    } catch (error) {
      console.error('[AuthProvider] Refresh error:', error)
    }
  }, [])

  const hasRole = useCallback(
    (role: string): boolean => {
      if (!state.user) return false
      return state.user.roles.some(r => r.toLowerCase() === role.toLowerCase())
    },
    [state.user]
  )

  const hasAnyRole = useCallback(
    (roles: string[]): boolean => {
      if (!state.user) return false
      return roles.some(role => state.user!.roles.some(r => r.toLowerCase() === role.toLowerCase()))
    },
    [state.user]
  )

  const value = useMemo<AuthContextType>(
    () => ({
      ...state,
      login,
      logout,
      hasRole,
      hasAnyRole,
      refreshUser,
    }),
    [state, login, logout, hasRole, hasAnyRole, refreshUser]
  )

  return <AuthContext value={value}>{children}</AuthContext>
}

export const useAuth = (): AuthContextType => {
  const context = use(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const useUser = (): UserProfile | null => {
  const { user } = useAuth()
  return user
}

export const useRoles = () => {
  const { hasRole, hasAnyRole, user } = useAuth()
  return {
    roles: user?.roles ?? [],
    hasRole,
    hasAnyRole,
    isAdmin: hasRole('admin'),
    isManager: hasAnyRole(['admin', 'manager']),
    isSales: hasAnyRole(['admin', 'manager', 'sales']),
    isAccountant: hasAnyRole(['admin', 'manager', 'accountant']),
  }
}

export type { Action, Resource } from './permissions'
export { permissionMatrix, getRequiredRoles } from './permissions'

export const usePermission = (action: Action, resource: Resource): boolean => {
  const { hasAnyRole, isAuthenticated } = useAuth()

  if (!isAuthenticated) return false

  const requiredRoles = getRequiredRoles(action, resource)
  return hasAnyRole(requiredRoles)
}
