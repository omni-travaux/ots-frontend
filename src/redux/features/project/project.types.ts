import type { Client } from '@redux/features/client'

export const ProjectStatus = {
  DRAFT: 'DRAFT',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  ON_HOLD: 'ON_HOLD',
  CANCELLED: 'CANCELLED',
} as const

export type ProjectStatus = (typeof ProjectStatus)[keyof typeof ProjectStatus]

export interface Project {
  id: number
  name: string
  description?: string | null
  client: Client
  status: ProjectStatus
  startDate?: string | null
  expectedEndDate?: string | null
  budget?: number | null
  createdAt?: string
  updatedAt?: string
}

export interface ProjectState {
  data: Project[]
  currentProject: Project | null
  isLoading: boolean
  isSaving: boolean
  error: string | null
  pagination: {
    currentPage: number
    pageSize: number
    totalElements: number
    totalPages: number
  }
}

export interface ProjectRequest {
  name: string
  description?: string | null
  clientId: number
  status?: ProjectStatus
  startDate?: string | null
  expectedEndDate?: string | null
  budget?: number | null
}

export interface UpdateProject extends Partial<ProjectRequest> {
  id: number
}

export interface UpdateProjectStatusParams {
  id: number
  status: ProjectStatus
}

export type DeletionTier = 'SAFE' | 'WARN' | 'BLOCKED'

export interface ProjectDeletionCheck {
  tier: DeletionTier
  draftQuotes: number
  sentQuotes: number
  acceptedQuotes: number
  draftInvoices: number
  unpaidInvoices: number
  paidInvoices: number
  paidInvoicesTotal: number
  totalInvoicesAmount: number
  expenses: number
  tickets: number
}

export interface FetchProjectsParams {
  page?: number
  size?: number
  clientId?: number
  status?: ProjectStatus
  search?: string
}

export function validateProjectStatusTransition(
  currentStatus: ProjectStatus,
  newStatus: ProjectStatus
): void {
  const validTransitions: Record<ProjectStatus, Set<ProjectStatus>> = {
    DRAFT: new Set([ProjectStatus.IN_PROGRESS, ProjectStatus.CANCELLED]),
    IN_PROGRESS: new Set([ProjectStatus.COMPLETED, ProjectStatus.ON_HOLD, ProjectStatus.CANCELLED]),
    ON_HOLD: new Set([ProjectStatus.IN_PROGRESS, ProjectStatus.CANCELLED]),
    COMPLETED: new Set(),
    CANCELLED: new Set(),
  }

  const allowedStatuses = validTransitions[currentStatus] ?? new Set()

  if (!allowedStatuses.has(newStatus)) {
    throw new Error(`Invalid status transition from ${currentStatus} to ${newStatus}`)
  }
}
