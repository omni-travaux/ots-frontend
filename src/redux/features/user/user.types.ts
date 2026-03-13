export interface UserSummaryDto {
  id: number
  keycloakId: string
  username: string
  email: string
  firstName: string | null
  lastName: string | null
  fullName: string
  phone: string | null
  department: string | null
  avatarUrl: string | null
  role: string | null
  clientRoles: ClientRoleDto[]
  isActive: boolean
  createdAt: string | null
}

export interface ClientRoleDto {
  clientId: string
  role: string
}

export interface UserDto extends UserSummaryDto {
  clientRoles: ClientRoleDto[]
  lastSeenAt: string | null
  updatedAt: string | null
  createdBy: string | null
}

export interface CreateUserRequest {
  username: string
  email: string
  firstName: string
  lastName: string
  phone?: string
  department?: string
  role: string
}

export interface UpdateUserRequest {
  firstName?: string
  lastName?: string
  email?: string
  phone?: string
  department?: string
}

export interface UserState {
  items: UserSummaryDto[]
  currentUser: UserDto | null
  me: UserDto | null
  loading: boolean
  pagination: { total: number; page: number; size: number } | null
  error: string | null
}
