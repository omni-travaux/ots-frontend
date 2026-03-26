import { apiClient } from './axiosConfig'
import type { PageResponse } from './types'
import type {
  Project,
  ProjectDeletionCheck,
  ProjectRequest,
  UpdateProject,
  FetchProjectsParams,
} from '@/redux/features/project/project.types'

export const projectApi = {
  async createProject(payload: ProjectRequest): Promise<Project> {
    const response = await apiClient.post<Project>('/projects', payload)
    return response.data
  },

  async fetchProjects(params: FetchProjectsParams = {}): Promise<PageResponse<Project>> {
    const { page = 0, size = 20, clientId, status, search } = params
    const queryParams = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
    })

    if (clientId) queryParams.append('clientId', clientId.toString())
    if (status) queryParams.append('status', status)
    if (search) queryParams.append('search', search)

    const response = await apiClient.get<PageResponse<Project>>(
      `/projects?${queryParams.toString()}`
    )
    return response.data
  },

  async searchProjects(search: string, page = 0, size = 20): Promise<PageResponse<Project>> {
    const queryParams = new URLSearchParams({
      search,
      page: page.toString(),
      size: size.toString(),
    })

    const response = await apiClient.get<PageResponse<Project>>(
      `/projects/search?${queryParams.toString()}`
    )
    return response.data
  },

  async getProjectById(id: number): Promise<Project> {
    const response = await apiClient.get<Project>(`/projects/${id}`)
    return response.data
  },

  async updateProject(payload: UpdateProject): Promise<Project> {
    const { id, ...data } = payload
    const response = await apiClient.put<Project>(`/projects/${id}`, data)
    return response.data
  },

  async updateProjectStatus(id: number, status: string): Promise<Project> {
    const response = await apiClient.put<Project>(`/projects/${id}/status`, null, {
      params: { status },
    })
    return response.data
  },

  async checkDeletion(id: number): Promise<ProjectDeletionCheck> {
    const response = await apiClient.get<ProjectDeletionCheck>(`/projects/${id}/deletion-check`)
    return response.data
  },

  async deleteProject(id: number): Promise<void> {
    await apiClient.delete(`/projects/${id}`)
  },
}
