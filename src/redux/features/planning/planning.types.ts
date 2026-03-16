export type PlanningStatus = 'DRAFT' | 'ACTIVE' | 'ARCHIVED'

export interface TaskDto {
  id: number
  name: string
  description?: string | null
  startDate?: string | null
  endDate?: string | null
  durationDays?: number | null
  progress: number
  responsible?: string | null
  dependsOnTaskId?: number | null
  position: number
}

export interface PhaseDto {
  id: number
  name: string
  color: string
  position: number
  startDate?: string | null
  endDate?: string | null
  tasks: TaskDto[]
}

export interface PlanningDto {
  id: number
  projectId: number
  versionNumber: number
  name: string
  status: PlanningStatus
  startDate?: string | null
  endDate?: string | null
  notes?: string | null
  phases: PhaseDto[]
  overallProgress: number
  createdAt?: string | null
  updatedAt?: string | null
  createdBy?: string | null
}

export interface PlanningSummaryDto {
  id: number
  projectId: number
  versionNumber: number
  name: string
  status: PlanningStatus
  startDate?: string | null
  endDate?: string | null
  taskCount: number
  overallProgress: number
  createdAt?: string | null
}

export interface CreateTaskRequest {
  name: string
  description?: string | null
  startDate?: string | null
  endDate?: string | null
  progress?: number
  responsible?: string | null
  dependsOnTaskId?: number | null
  position?: number
}

export interface CreatePhaseRequest {
  name: string
  color?: string
  position?: number
  startDate?: string | null
  endDate?: string | null
  tasks?: CreateTaskRequest[]
}

export interface CreatePlanningRequest {
  name: string
  startDate?: string | null
  endDate?: string | null
  notes?: string | null
  phases?: CreatePhaseRequest[]
}

export type UpdatePlanningRequest = CreatePlanningRequest

export interface PlanningState {
  summaries: PlanningSummaryDto[]
  current: PlanningDto | null
  isLoading: boolean
  isSaving: boolean
  error: string | null
}
