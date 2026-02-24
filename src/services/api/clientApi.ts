import { apiClient } from './axiosConfig'
import type { PageResponse } from './types'
import type { ClientRequest, UpdateClient } from '@/redux/features/client'
import type { Client } from '@redux/features/client/client.types.ts'

export const clientApi = {
  async createClient(payload: ClientRequest): Promise<Client> {
    const formData = new FormData()
    formData.append(
      'request',
      new Blob([JSON.stringify({ ...payload })], {
        type: 'application/json',
      })
    )

    if (payload?.company?.logo) formData.append('logo', payload?.company?.logo)

    const response = await apiClient.post<Client>('/clients', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  async fetchClients(page = 0, size = 10, search?: string): Promise<PageResponse<Client>> {
    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
    })

    if (search) {
      params.append('search', search)
    }

    return await apiClient
      .get<PageResponse<Client>>(`/clients?${params.toString()}`)
      .then(response => response.data)
  },

  async updateClient(payload: UpdateClient): Promise<Client> {
    return await apiClient
      .put<Client>(`/clients/${payload.id}`, payload)
      .then(response => response.data)
  },

  async getClientById(id: number): Promise<Client> {
    const response = await apiClient.get<Client>(`/clients/${id}`)
    return response.data
  },

  async deleteClient(id: number): Promise<void> {
    await apiClient.delete(`/clients/${id}`)
  },
}
