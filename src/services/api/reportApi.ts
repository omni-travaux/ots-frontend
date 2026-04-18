import apiClient from './axiosConfig'
import type {
  MonthlySummaryDto,
  ProjectProfitabilityDto,
  AgingReportDto,
} from '../../redux/features/report/report.types'

const reportApi = {
  getMonthlySummary: async (year?: number): Promise<MonthlySummaryDto> => {
    const params = new URLSearchParams()
    if (year) params.append('year', year.toString())
    const response = await apiClient.get<MonthlySummaryDto>(
      `/reports/monthly-summary?${params.toString()}`
    )
    return response.data
  },

  getProjectProfitability: async (): Promise<ProjectProfitabilityDto[]> => {
    const response = await apiClient.get<ProjectProfitabilityDto[]>(
      '/reports/project-profitability'
    )
    return response.data
  },

  getAgingReport: async (): Promise<AgingReportDto> => {
    const response = await apiClient.get<AgingReportDto>('/reports/aging')
    return response.data
  },
}

export default reportApi
