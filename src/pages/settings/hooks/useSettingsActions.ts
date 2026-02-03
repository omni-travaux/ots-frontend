import { useNavigate } from 'react-router-dom'
import { message } from 'antd'
import { type AppDispatch, useAppDispatch } from '@redux/store'
import { fetchSettings, updateSettings, createSettings } from '@redux/features/settings'
import type { CompanySettings } from '@redux/features/settings'
import { settingsApi } from '@/services/api/settingsApi.ts'

export function useSettingsActions() {
  const dispatch: AppDispatch = useAppDispatch()
  const navigate = useNavigate()

  const handleFetch = async () => {
    try {
      const exists = await settingsApi.checkSettingsExist()
      if (!exists) {
        message.warning('Il y a aucun paramètre défini pour cette entreprise')
        return false
      }
      await dispatch(fetchSettings()).unwrap()
      return true
    } catch (error) {
      message.warning('Erreur lors de la vérification des paramètres')
      console.error('Error while fetching settings', error)
      return false
    }
  }

  const handleCreate = async (settings: CompanySettings, logo?: File) => {
    try {
      await dispatch(createSettings({ input: settings, logo })).unwrap()
      message.success('Paramètres créés avec succès')
      return true
    } catch (error) {
      message.error('Erreur lors de la création des paramètres')
      console.error('Create settings error:', error)
      return false
    }
  }

  const handleUpdate = async (settings: CompanySettings, logo?: File) => {
    try {
      await dispatch(updateSettings({ input: settings, logo })).unwrap()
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
    void navigate(-1)
  }

  return {
    handleFetch,
    handleCreate,
    handleUpdate,
    handleReset,
    handleCancel,
  }
}
