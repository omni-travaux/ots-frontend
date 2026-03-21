export {
  fetchTickets,
  fetchTicket,
  fetchOpenCount,
  createTicket,
  updateTicket,
  addComment,
  deleteTicket,
  clearCurrentTicket,
} from './ticket.slice'
export type {
  TicketType,
  TicketPriority,
  TicketStatus,
  TicketDto,
  TicketSummaryDto,
  CommentDto,
  CreateTicketRequest,
  UpdateTicketRequest,
} from './ticket.types'
export { default as ticketReducer } from './ticket.slice'
