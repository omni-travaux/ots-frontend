export {
  fetchClients,
  createClient,
  updateClient,
  deleteClient,
  fetchClientById,
  clearCurrentClient,
} from './client.slice'
export { clientReducer as clientReducer } from './client.slice'

export type {
  Company,
  Client,
  Contact,
  ClientRequest,
  UpdateClient,
  ClientState,
} from './client.types'
