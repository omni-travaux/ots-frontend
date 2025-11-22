export {
  createClientContact,
  createCompanyClient,
  updateClientContact,
  Contactstable,
} from './client.slice'
export { contactReducer as clientReducer } from './client.slice'

export type {
  Company,
  Contact,
  ContactSource,
  CreateContactInput,
  UpdateContactInput,
  CreateCompanyClientPayload,
  CompanyClientResult,
  CreateCompanyInput,
  ContactState,
} from './client.types'
