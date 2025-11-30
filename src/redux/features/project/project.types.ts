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

export interface FetchProjectsParams {
  page?: number
  size?: number
  clientId?: number
  status?: ProjectStatus
  search?: string
}
