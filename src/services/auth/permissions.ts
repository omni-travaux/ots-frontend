export type Action = 'view' | 'create' | 'edit' | 'delete' | 'manage'
export type Resource = 'quotes' | 'clients' | 'projects' | 'settings'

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

export const getRequiredRoles = (action: Action, resource: Resource): string[] => {
  return permissionMatrix[resource]?.[action] ?? []
}

export const hasPermission = (userRoles: string[], action: Action, resource: Resource): boolean => {
  const requiredRoles = getRequiredRoles(action, resource)
  const normalizedUserRoles = userRoles.map(r => r.toLowerCase())
  return requiredRoles.some(role => normalizedUserRoles.includes(role.toLowerCase()))
}
