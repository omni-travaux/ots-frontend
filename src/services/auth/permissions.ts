/**
 * Centralized permission matrix for role-based access control.
 * Single source of truth for frontend permission checks.
 * 
 * Keep in sync with backend @PreAuthorize annotations.
 */

export type Action = 'view' | 'create' | 'edit' | 'delete' | 'manage'
export type Resource = 'quotes' | 'clients' | 'projects' | 'settings'

/**
 * Permission matrix: maps resource + action to required roles
 * 
 * Usage:
 *   const roles = permissionMatrix.quotes.edit  // ['admin', 'manager']
 */
export const permissionMatrix: Record<Resource, Record<Action, string[]>> = {
  quotes: {
    view: ['admin', 'manager', 'user'],
    create: ['admin', 'manager'],
    edit: ['admin', 'manager'],
    delete: ['admin'],
    manage: ['admin', 'manager'],
  },
  clients: {
    view: ['admin', 'manager', 'user'],
    create: ['admin', 'manager'],
    edit: ['admin', 'manager'],
    delete: ['admin'],
    manage: ['admin', 'manager'],
  },
  projects: {
    view: ['admin', 'manager', 'user'],
    create: ['admin', 'manager'],
    edit: ['admin', 'manager'],
    delete: ['admin'],
    manage: ['admin', 'manager'],
  },
  settings: {
    view: ['admin', 'manager', 'user', 'sales'],
    create: ['admin'],
    edit: ['admin'],
    delete: ['admin'],
    manage: ['admin'],
  },
}

/**
 * Get required roles for a specific action on a resource
 */
export const getRequiredRoles = (action: Action, resource: Resource): string[] => {
  return permissionMatrix[resource]?.[action] ?? []
}

/**
 * Check if any of the user's roles satisfy the permission requirement
 */
export const hasPermission = (
  userRoles: string[],
  action: Action,
  resource: Resource
): boolean => {
  const requiredRoles = getRequiredRoles(action, resource)
  const normalizedUserRoles = userRoles.map(r => r.toLowerCase())
  return requiredRoles.some(role => normalizedUserRoles.includes(role.toLowerCase()))
}
