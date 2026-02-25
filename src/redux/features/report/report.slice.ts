import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import reportApi from '@/services/api/reportApi'
import type { ReportState } from './report.types'

const initialState: ReportState = {
  monthlySummary: null,
  projectProfitability: [],
  agingReport: null,
  loadingMonthly: false,
  loadingProfitability: false,
  loadingAging: false,
  error: null,
}

export const fetchMonthlySummary = createAsyncThunk(
  'reports/fetchMonthlySummary',
  async (year?: number) => reportApi.getMonthlySummary(year),
)

export const fetchProjectProfitability = createAsyncThunk(
  'reports/fetchProjectProfitability',
  async () => reportApi.getProjectProfitability(),
)

export const fetchAgingReport = createAsyncThunk(
  'reports/fetchAgingReport',
  async () => reportApi.getAgingReport(),
)

const reportSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      // Monthly summary
      .addCase(fetchMonthlySummary.pending, state => {
        state.loadingMonthly = true
        state.error = null
      })
      .addCase(fetchMonthlySummary.fulfilled, (state, action) => {
        state.loadingMonthly = false
        state.monthlySummary = action.payload
      })
      .addCase(fetchMonthlySummary.rejected, (state, action) => {
        state.loadingMonthly = false
        state.error = action.error.message ?? 'Erreur'
      })
      // Project profitability
      .addCase(fetchProjectProfitability.pending, state => {
        state.loadingProfitability = true
        state.error = null
      })
      .addCase(fetchProjectProfitability.fulfilled, (state, action) => {
        state.loadingProfitability = false
        state.projectProfitability = action.payload
      })
      .addCase(fetchProjectProfitability.rejected, (state, action) => {
        state.loadingProfitability = false
        state.error = action.error.message ?? 'Erreur'
      })
      // Aging report
      .addCase(fetchAgingReport.pending, state => {
        state.loadingAging = true
        state.error = null
      })
      .addCase(fetchAgingReport.fulfilled, (state, action) => {
        state.loadingAging = false
        state.agingReport = action.payload
      })
      .addCase(fetchAgingReport.rejected, (state, action) => {
        state.loadingAging = false
        state.error = action.error.message ?? 'Erreur'
      })
  },
})

export const reportReducer = reportSlice.reducer
