export type TicketType = 'BUG' | 'REMARK' | 'FEATURE_REQUEST' | 'QUESTION'
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'

export interface CommentDto {
  id: number
  content: string
  createdBy?: string | null
  createdAt?: string | null
}

export interface TicketDto {
  id: number
  title: string
  description: string
  type: TicketType
  priority: TicketPriority
  status: TicketStatus
  assignedTo?: string | null
  projectId?: number | null
  projectName?: string | null
  resolvedAt?: string | null
  comments: CommentDto[]
  createdBy?: string | null
  createdAt?: string | null
  updatedAt?: string | null
}

export interface TicketSummaryDto {
  id: number
  title: string
  description: string
  type: TicketType
  priority: TicketPriority
  status: TicketStatus
  assignedTo?: string | null
  projectId?: number | null
  projectName?: string | null
  commentCount: number
  createdBy?: string | null
  createdAt?: string | null
  updatedAt?: string | null
}

export interface CreateTicketRequest {
  title: string
  description: string
  type: TicketType
  priority?: TicketPriority
  projectId?: number | null
}

export interface UpdateTicketRequest {
  title: string
  description: string
  type: TicketType
  priority: TicketPriority
  status: TicketStatus
  assignedTo?: string | null
  projectId?: number | null
}

export interface AddCommentRequest {
  content: string
}

export interface TicketState {
  items: TicketSummaryDto[]
  current: TicketDto | null
  openCount: number
  isLoading: boolean
  isSaving: boolean
  error: string | null
}
