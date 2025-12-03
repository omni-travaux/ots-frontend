import { apiClient } from './axiosConfig'
import type { CompanySettings, UpdateSettingsInput } from '@/redux/features/settings'

export const settingsApi = {
  async createSettings(input: CompanySettings, logo?: File): Promise<CompanySettings> {
    const formData = new FormData()
    formData.append('settings', JSON.stringify(input))
    if (logo) {
      formData.append('logo', logo)
    }

    const response = await apiClient.post<CompanySettings>('/settings', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  async fetchSettings(): Promise<CompanySettings> {
    const response = await apiClient.get<CompanySettings>('/settings')
    return response.data
  },

  async updateSettings(input: UpdateSettingsInput, logo?: File): Promise<CompanySettings> {
    const formData = new FormData()
    formData.append('settings', JSON.stringify(input))
    if (logo) {
      formData.append('logo', logo)
    }

    const response = await apiClient.put<CompanySettings>('/settings', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  async getLogoUrl(logoPath: string): Promise<string | null> {
    try {
      const response = await apiClient.get<{ url: string }>(`/settings/logo/${logoPath}`)
      return response.data.url
    } catch {
      return null
    }
  },

  async fetchSettingsHistory(): Promise<CompanySettings[]> {
    const response = await apiClient.get<CompanySettings[]>('/settings/history')
    return response.data
  },

  async checkSettingsExist(): Promise<boolean> {
    try {
      const response = await apiClient.get<{ exists: boolean }>('/settings/exists')
      return response.data.exists
    } catch {
      return false
    }
  },
}
