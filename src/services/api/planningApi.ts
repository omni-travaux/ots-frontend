import { apiClient } from './axiosConfig'
import type {
  PlanningDto,
  PlanningSummaryDto,
  CreatePlanningRequest,
  UpdatePlanningRequest,
  ProgressCurvePointDto,
} from '@/redux/features/planning/planning.types'

export const planningApi = {
  async getPlannings(projectId: number): Promise<PlanningSummaryDto[]> {
    const res = await apiClient.get<PlanningSummaryDto[]>(`/projects/${projectId}/plannings`)
    return res.data
  },

  async getPlanning(projectId: number, planningId: number): Promise<PlanningDto> {
    const res = await apiClient.get<PlanningDto>(`/projects/${projectId}/plannings/${planningId}`)
    return res.data
  },

  async createPlanning(projectId: number, payload: CreatePlanningRequest): Promise<PlanningDto> {
    const res = await apiClient.post<PlanningDto>(`/projects/${projectId}/plannings`, payload)
    return res.data
  },

  async updatePlanning(
    projectId: number,
    planningId: number,
    payload: UpdatePlanningRequest
  ): Promise<PlanningDto> {
    const res = await apiClient.put<PlanningDto>(
      `/projects/${projectId}/plannings/${planningId}`,
      payload
    )
    return res.data
  },

  async activatePlanning(projectId: number, planningId: number): Promise<PlanningDto> {
    const res = await apiClient.post<PlanningDto>(
      `/projects/${projectId}/plannings/${planningId}/activate`
    )
    return res.data
  },

  async duplicatePlanning(projectId: number, planningId: number): Promise<PlanningDto> {
    const res = await apiClient.post<PlanningDto>(
      `/projects/${projectId}/plannings/${planningId}/duplicate`
    )
    return res.data
  },

  async deletePlanning(projectId: number, planningId: number): Promise<void> {
    await apiClient.delete(`/projects/${projectId}/plannings/${planningId}`)
  },

  async getPdfUrl(projectId: number, planningId: number): Promise<string> {
    const res = await apiClient.post<{ url: string }>(
      `/projects/${projectId}/plannings/${planningId}/pdf`
    )
    return res.data.url
  },

  async getProgressCurve(projectId: number, planningId: number): Promise<ProgressCurvePointDto[]> {
    const res = await apiClient.get<ProgressCurvePointDto[]>(
      `/projects/${projectId}/plannings/${planningId}/progress-curve`
    )
    return res.data
  },
}
