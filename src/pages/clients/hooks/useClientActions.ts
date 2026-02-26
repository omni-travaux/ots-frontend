import { message } from 'antd'
import { useAppDispatch } from '@redux/store'
import {
  type ClientRequest,
  createClient,
  deleteClient,
  fetchClients,
  updateClient,
} from '@redux/features/client'

export function useClientActions() {
  const dispatch = useAppDispatch()

  const handleCreate = async (payload: ClientRequest) => {
    try {
      await dispatch(createClient(payload)).unwrap()
      message.success('Contact créé avec succès')
      return true
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : 'Erreur lors de la création du contact'
      )
      console.error('Create contact error:', error)
      return false
    }
  }

  const handleUpdate = async (id: number, payload: ClientRequest) => {
    try {
      await dispatch(updateClient({ ...payload, id })).unwrap()
      message.success('Contact mis à jour avec succès')
      return true
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : 'Erreur lors de la mise à jour du contact'
      )
      console.error('Update contact error:', error)
      return false
    }
  }

  const handleDelete = async (_id: number) => {
    try {
      await dispatch(deleteClient(_id)).unwrap()
      message.success('Contact supprimé avec succès')
      return true
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : 'Erreur lors de la suppression du contact'
      )
      console.error('Delete contact error:', error)
      return false
    }
  }

  const handleFetchClients = async (page?: number, size?: number, search?: string) => {
    try {
      await dispatch(fetchClients({ page, size, search })).unwrap()
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : 'Erreur lors du chargement des contacts'
      )
      console.error('Fetch clients error:', error)
    }
  }

  return {
    handleCreate,
    handleUpdate,
    handleDelete,
    handleFetchClients,
  }
}
