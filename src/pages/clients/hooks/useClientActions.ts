/**
 * Custom hook for client actions
 */

import { useNavigate } from 'react-router-dom'
import { message } from 'antd'
import { useAppDispatch } from '@redux/store'
import { createClientContact, updateClientContact } from '@redux/features/client'
import type { CreateContactInput } from '@redux/features/client'

export function useClientActions() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const handleCreate = async (payload: CreateContactInput) => {
    try {
      await dispatch(createClientContact(payload)).unwrap()
      message.success('Contact créé avec succès')
      return true
    } catch (error) {
      message.error('Erreur lors de la création du contact')
      console.error('Create contact error:', error)
      return false
    }
  }

  const handleUpdate = async (id: number, payload: CreateContactInput) => {
    try {
      await dispatch(updateClientContact({ ...payload, id })).unwrap()
      message.success('Contact mis à jour avec succès')
      return true
    } catch (error) {
      message.error('Erreur lors de la mise à jour du contact')
      console.error('Update contact error:', error)
      return false
    }
  }

  const handleDelete = (_id: number) => {
    // TODO: Implement delete contact action in Redux slice
    console.warn('Delete contact not yet implemented')
    message.warning('Delete functionality not yet available')
    return Promise.resolve(false)
  }

  const handleView = (id: number) => {
    void navigate(`/clients/${id}`)
  }

  return {
    handleCreate,
    handleUpdate,
    handleDelete,
    handleView,
  }
}
