/**
 * Custom hook for settings actions
 */

import { useNavigate } from 'react-router-dom'
import { message } from 'antd'
import { useAppDispatch } from '@redux/store'
import { fetchSettings, updateSettings } from '@redux/features/settings'
import type { CompanySettings } from '@redux/features/settings'

export function useSettingsActions() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const handleFetch = async () => {
    try {
      await dispatch(fetchSettings()).unwrap()
      return true
    } catch (error) {
      message.error('Erreur lors du chargement des paramètres')
      console.error('Fetch settings error:', error)
      return false
    }
  }

  const handleUpdate = async (settings: CompanySettings) => {
    try {
      await dispatch(updateSettings(settings)).unwrap()
      message.success('Paramètres mis à jour avec succès')
      return true
    } catch (error) {
      message.error('Erreur lors de la mise à jour des paramètres')
      console.error('Update settings error:', error)
      return false
    }
  }

  const handleReset = () => {
    void handleFetch()
  }

  const handleCancel = () => {
    navigate(-1)
  }

  return {
    handleFetch,
    handleUpdate,
    handleReset,
    handleCancel,
  }
}
