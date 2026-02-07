/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  UserManager,
  WebStorageStateStore,
  type User,
  type UserManagerSettings,
} from 'oidc-client-ts'

/**
 * OpenID Connect configuration.
 * Provider-agnostic: works with Keycloak, Auth0, Okta, Azure AD, etc.
 */
const oidcConfig: UserManagerSettings = {
  authority: import.meta.env.VITE_OIDC_AUTHORITY ?? 'http://localhost:8180/realms/ots-erp',
  client_id: import.meta.env.VITE_OIDC_CLIENT_ID ?? 'ots-frontend',
  redirect_uri: import.meta.env.VITE_OIDC_REDIRECT_URI ?? `${window.location.origin}/callback`,
  post_logout_redirect_uri:
    import.meta.env.VITE_OIDC_POST_LOGOUT_REDIRECT_URI ?? window.location.origin,
  response_type: 'code',
  scope: 'openid profile email roles',
  automaticSilentRenew: true,
  silentRequestTimeoutInSeconds: 30,
  includeIdTokenInSilentRenew: true,
  loadUserInfo: true,
  userStore: new WebStorageStateStore({ store: window.localStorage }),
  // PKCE is enabled by default in oidc-client-ts
}

/**
 * User profile extracted from OIDC tokens
 */
export interface UserProfile {
  id: string
  email: string
  name: string
  firstName?: string
  lastName?: string
  picture?: string
  roles: string[]
  accessToken: string
  idToken?: string
  expiresAt?: number
}

/**
 * Auth state for the application
 */
export interface AuthState {
  isAuthenticated: boolean
  isLoading: boolean
  user: UserProfile | null
  error: string | null
}

/**
 * OpenID Connect Authentication Service
 * Provider-agnostic implementation using standard OIDC protocols
 */
class OidcAuthService {
  private userManager: UserManager
  private currentUser: User | null = null

  constructor() {
    this.userManager = new UserManager(oidcConfig)
    this.setupEventListeners()
  }

  /**
   * Set up event listeners for token events
   */
  private setupEventListeners(): void {
    this.userManager.events.addUserLoaded(user => {
      if (import.meta.env.DEV) {
        console.log('[OIDC] User loaded:', user.profile.email)
      }
      this.currentUser = user
      this.storeToken(user.access_token)
    })

    this.userManager.events.addUserUnloaded(() => {
      if (import.meta.env.DEV) {
        console.log('[OIDC] User unloaded')
      }
      this.currentUser = null
      this.clearToken()
    })

    this.userManager.events.addAccessTokenExpiring(() => {
      if (import.meta.env.DEV) {
        console.log('[OIDC] Access token expiring, attempting silent refresh...')
      }
    })

    this.userManager.events.addAccessTokenExpired(() => {
      if (import.meta.env.DEV) {
        console.log('[OIDC] Access token expired')
      }
      this.clearToken()
    })

    this.userManager.events.addSilentRenewError(error => {
      console.error('[OIDC] Silent renew error:', error)
    })
  }

  /**
   * Store token in localStorage for axios interceptor
   */
  private storeToken(token: string): void {
    localStorage.setItem('auth_token', token)
  }

  /**
   * Clear token from localStorage
   */
  private clearToken(): void {
    localStorage.removeItem('auth_token')
  }

  /**
   * Initiate login flow - redirects to OIDC provider
   */
  async login(returnUrl?: string): Promise<void> {
    try {
      await this.userManager.signinRedirect({
        state: { returnUrl: returnUrl ?? window.location.pathname },
      })
    } catch (error) {
      console.error('[OIDC] Login redirect failed:', error)
      throw error
    }
  }

  /**
   * Handle callback from OIDC provider after login
   */
  async handleCallback(): Promise<UserProfile | null> {
    try {
      const user = await this.userManager.signinRedirectCallback()
      this.currentUser = user
      this.storeToken(user.access_token)
      return this.mapUserToProfile(user)
    } catch (error) {
      console.error('[OIDC] Callback handling failed:', error)
      throw error
    }
  }

  /**
   * Logout user - redirects to OIDC provider for logout
   */
  async logout(): Promise<void> {
    try {
      this.clearToken()
      await this.userManager.signoutRedirect()
    } catch (error) {
      console.error('[OIDC] Logout failed:', error)
      // Clear local state even if remote logout fails
      await this.userManager.removeUser()
      throw error
    }
  }

  /**
   * Get current authenticated user
   */
  async getUser(): Promise<UserProfile | null> {
    try {
      const user = await this.userManager.getUser()
      if (user && !user.expired) {
        this.currentUser = user
        this.storeToken(user.access_token)
        return this.mapUserToProfile(user)
      }
      return null
    } catch (error) {
      console.error('[OIDC] Get user failed:', error)
      return null
    }
  }

  /**
   * Check if user is authenticated
   */
  async isAuthenticated(): Promise<boolean> {
    const user = await this.getUser()
    return user !== null
  }

  /**
   * Get current access token
   */
  async getAccessToken(): Promise<string | null> {
    const user = await this.userManager.getUser()
    if (user && !user.expired) {
      return user.access_token
    }
    return null
  }

  /**
   * Silently refresh the access token
   */
  async silentRefresh(): Promise<UserProfile | null> {
    try {
      const user = await this.userManager.signinSilent()
      if (user) {
        this.currentUser = user
        this.storeToken(user.access_token)
        return this.mapUserToProfile(user)
      }
      return null
    } catch (error) {
      console.error('[OIDC] Silent refresh failed:', error)
      return null
    }
  }

  /**
   * Extract roles from token claims
   * Prioritizes client-specific roles (resource_access) over realm roles.
   * 
   * Role extraction order (first match wins):
   * 1. resource_access.<client_id>.roles (client-specific, recommended)
   * 2. roles claim (standard OIDC)
   * 3. groups (Azure AD)
   * 
   * NOTE: realm_access is intentionally NOT used - client roles provide better
   * security isolation when multiple applications share the same realm.
   */
  private extractRoles(user: User): string[] {
    const clientId = oidcConfig.client_id
    
    // Try to get claims from access token (where resource_access typically lives)
    let claims: Record<string, unknown> = user.profile
    
    // Decode access token to get resource_access claim
    try {
      const accessTokenPayload = JSON.parse(atob(user.access_token.split('.')[1]))
      
      // Priority 1: Client-specific roles from access token
      const resourceAccess = accessTokenPayload.resource_access as Record<string, { roles?: string[] }> | undefined
      if (resourceAccess?.[clientId]?.roles?.length) {
        console.log('[OIDC] Found client roles in access_token:', resourceAccess[clientId].roles)
        return [...resourceAccess[clientId].roles]
      }
      
      // Also check for roles claim in access token
      if (accessTokenPayload.roles && Array.isArray(accessTokenPayload.roles) && accessTokenPayload.roles.length > 0) {
        console.log('[OIDC] Found roles claim in access_token:', accessTokenPayload.roles)
        return [...accessTokenPayload.roles]
      }
      
      // Use access token claims for further checks
      claims = accessTokenPayload
    } catch (e) {
      console.warn('[OIDC] Failed to decode access token, falling back to profile claims')
    }

    // Fallback: Check ID token profile claims
    const profileResourceAccess = user.profile.resource_access as Record<string, { roles?: string[] }> | undefined
    if (profileResourceAccess?.[clientId]?.roles?.length) {
      return [...profileResourceAccess[clientId].roles]
    }

    // Priority 2: Standard 'roles' claim (Auth0, Okta, etc.)
    const roles = claims.roles as string[] | undefined
    if (roles && Array.isArray(roles) && roles.length > 0) {
      return [...roles]
    }

    // Priority 3: Azure AD groups
    const groups = claims.groups as string[] | undefined
    if (groups && Array.isArray(groups) && groups.length > 0) {
      return [...groups]
    }

    console.warn('[OIDC] No roles found in token')
    return []
  }

  /**
   * Map OIDC User to application UserProfile
   */
  private mapUserToProfile(user: User): UserProfile {
    const roles = this.extractRoles(user)

    return {
      id: user.profile.sub,
      email: user.profile.email ?? '',
      name: user.profile.name ?? user.profile.preferred_username ?? '',
      firstName: user.profile.given_name,
      lastName: user.profile.family_name,
      picture: user.profile.picture,
      roles,
      accessToken: user.access_token,
      idToken: user.id_token,
      expiresAt: user.expires_at,
    }
  }

  /**
   * Check if user has a specific role
   */
  async hasRole(role: string): Promise<boolean> {
    const user = await this.getUser()
    if (!user) return false
    return user.roles.some(r => r.toLowerCase() === role.toLowerCase())
  }

  /**
   * Check if user has any of the specified roles
   */
  async hasAnyRole(roles: string[]): Promise<boolean> {
    const user = await this.getUser()
    if (!user) return false
    return roles.some(role => user.roles.some(r => r.toLowerCase() === role.toLowerCase()))
  }

  /**
   * Get the return URL from callback state
   */
  getReturnUrl(): string {
    try {
      const state = this.currentUser?.state as { returnUrl?: string } | undefined
      return state?.returnUrl ?? '/dashboard'
    } catch {
      return '/dashboard'
    }
  }
}

// Export singleton instance
export const authService = new OidcAuthService()
export type { User }
