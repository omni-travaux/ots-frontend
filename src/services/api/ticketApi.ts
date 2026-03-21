import { apiClient } from './axiosConfig'
import type {
  TicketDto,
  TicketSummaryDto,
  CreateTicketRequest,
  UpdateTicketRequest,
  AddCommentRequest,
} from '@/redux/features/ticket/ticket.types'

export interface TicketQueryParams {
  status?: string
  type?: string
  priority?: string
  assignedTo?: string
  projectId?: number
  mine?: boolean
}

export const ticketApi = {
  async getTickets(params: TicketQueryParams = {}): Promise<TicketSummaryDto[]> {
    const res = await apiClient.get<TicketSummaryDto[]>('/tickets', { params })
    return res.data
  },

  async getTicket(ticketId: number): Promise<TicketDto> {
    const res = await apiClient.get<TicketDto>(`/tickets/${ticketId}`)
    return res.data
  },

  async getOpenCount(): Promise<number> {
    const res = await apiClient.get<{ count: number }>('/tickets/open-count')
    return res.data.count
  },

  async createTicket(payload: CreateTicketRequest): Promise<TicketDto> {
    const res = await apiClient.post<TicketDto>('/tickets', payload)
    return res.data
  },

  async updateTicket(ticketId: number, payload: UpdateTicketRequest): Promise<TicketDto> {
    const res = await apiClient.put<TicketDto>(`/tickets/${ticketId}`, payload)
    return res.data
  },

  async addComment(ticketId: number, payload: AddCommentRequest): Promise<TicketDto> {
    const res = await apiClient.post<TicketDto>(`/tickets/${ticketId}/comments`, payload)
    return res.data
  },

  async deleteTicket(ticketId: number): Promise<void> {
    await apiClient.delete(`/tickets/${ticketId}`)
  },
}
