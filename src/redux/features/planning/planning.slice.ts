import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { planningApi } from '@/services/api/planningApi'
import type {
  PlanningState,
  PlanningDto,
  PlanningSummaryDto,
  CreatePlanningRequest,
  UpdatePlanningRequest,
} from './planning.types'

const initialState: PlanningState = {
  summaries: [],
  current: null,
  isLoading: false,
  isSaving: false,
  error: null,
}

export const fetchPlannings = createAsyncThunk<
  PlanningSummaryDto[],
  number,
  { rejectValue: string }
>('planning/fetchPlannings', async (projectId, { rejectWithValue }) => {
  try {
    return await planningApi.getPlannings(projectId)
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Erreur lors du chargement')
  }
})

export const fetchPlanning = createAsyncThunk<
  PlanningDto,
  { projectId: number; planningId: number },
  { rejectValue: string }
>('planning/fetchPlanning', async ({ projectId, planningId }, { rejectWithValue }) => {
  try {
    return await planningApi.getPlanning(projectId, planningId)
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Erreur lors du chargement')
  }
})

export const createPlanning = createAsyncThunk<
  PlanningDto,
  { projectId: number; payload: CreatePlanningRequest },
  { rejectValue: string }
>('planning/createPlanning', async ({ projectId, payload }, { rejectWithValue }) => {
  try {
    return await planningApi.createPlanning(projectId, payload)
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Erreur lors de la création')
  }
})

export const updatePlanning = createAsyncThunk<
  PlanningDto,
  { projectId: number; planningId: number; payload: UpdatePlanningRequest },
  { rejectValue: string }
>('planning/updatePlanning', async ({ projectId, planningId, payload }, { rejectWithValue }) => {
  try {
    return await planningApi.updatePlanning(projectId, planningId, payload)
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Erreur lors de la mise à jour')
  }
})

export const activatePlanning = createAsyncThunk<
  PlanningDto,
  { projectId: number; planningId: number },
  { rejectValue: string }
>('planning/activatePlanning', async ({ projectId, planningId }, { rejectWithValue }) => {
  try {
    return await planningApi.activatePlanning(projectId, planningId)
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Erreur lors de l\'activation')
  }
})

export const duplicatePlanning = createAsyncThunk<
  PlanningDto,
  { projectId: number; planningId: number },
  { rejectValue: string }
>('planning/duplicatePlanning', async ({ projectId, planningId }, { rejectWithValue }) => {
  try {
    return await planningApi.duplicatePlanning(projectId, planningId)
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Erreur lors de la duplication')
  }
})

export const deletePlanning = createAsyncThunk<
  number,
  { projectId: number; planningId: number },
  { rejectValue: string }
>('planning/deletePlanning', async ({ projectId, planningId }, { rejectWithValue }) => {
  try {
    await planningApi.deletePlanning(projectId, planningId)
    return planningId
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Erreur lors de la suppression')
  }
})

const planningSlice = createSlice({
  name: 'planning',
  initialState,
  reducers: {
    clearCurrentPlanning(state) {
      state.current = null
    },
    clearPlannings(state) {
      state.summaries = []
      state.current = null
    },
  },
  extraReducers: builder => {
    // fetchPlannings
    builder
      .addCase(fetchPlannings.pending, state => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchPlannings.fulfilled, (state, action) => {
        state.isLoading = false
        state.summaries = action.payload
      })
      .addCase(fetchPlannings.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload ?? 'Erreur'
      })

    // fetchPlanning
    builder
      .addCase(fetchPlanning.pending, state => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchPlanning.fulfilled, (state, action) => {
        state.isLoading = false
        state.current = action.payload
      })
      .addCase(fetchPlanning.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload ?? 'Erreur'
      })

    // createPlanning
    builder
      .addCase(createPlanning.pending, state => {
        state.isSaving = true
        state.error = null
      })
      .addCase(createPlanning.fulfilled, (state, action) => {
        state.isSaving = false
        state.current = action.payload
        state.summaries.unshift({
          id: action.payload.id,
          projectId: action.payload.projectId,
          versionNumber: action.payload.versionNumber,
          name: action.payload.name,
          status: action.payload.status,
          startDate: action.payload.startDate,
          endDate: action.payload.endDate,
          taskCount: action.payload.phases.flatMap(p => p.tasks).length,
          overallProgress: action.payload.overallProgress,
          overdueTaskCount: 0,
          createdAt: action.payload.createdAt,
        })
      })
      .addCase(createPlanning.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload ?? 'Erreur'
      })

    // updatePlanning
    builder
      .addCase(updatePlanning.pending, state => {
        state.isSaving = true
        state.error = null
      })
      .addCase(updatePlanning.fulfilled, (state, action) => {
        state.isSaving = false
        state.current = action.payload
        const idx = state.summaries.findIndex(s => s.id === action.payload.id)
        if (idx !== -1) {
          state.summaries[idx] = {
            ...state.summaries[idx],
            name: action.payload.name,
            startDate: action.payload.startDate,
            endDate: action.payload.endDate,
            taskCount: action.payload.phases.flatMap(p => p.tasks).length,
            overallProgress: action.payload.overallProgress,
          }
        }
      })
      .addCase(updatePlanning.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload ?? 'Erreur'
      })

    // activatePlanning
    builder.addCase(activatePlanning.fulfilled, (state, action) => {
      // update activated one
      const idx = state.summaries.findIndex(s => s.id === action.payload.id)
      if (idx !== -1) state.summaries[idx].status = 'ACTIVE'
      // archive previous active
      state.summaries.forEach(s => {
        if (s.id !== action.payload.id && s.status === 'ACTIVE') s.status = 'ARCHIVED'
      })
      if (state.current?.id === action.payload.id) state.current.status = 'ACTIVE'
    })

    // duplicatePlanning
    builder.addCase(duplicatePlanning.fulfilled, (state, action) => {
      state.current = action.payload
      state.summaries.unshift({
        id: action.payload.id,
        projectId: action.payload.projectId,
        versionNumber: action.payload.versionNumber,
        name: action.payload.name,
        status: action.payload.status,
        startDate: action.payload.startDate,
        endDate: action.payload.endDate,
        taskCount: action.payload.phases.flatMap(p => p.tasks).length,
        overallProgress: action.payload.overallProgress,
        overdueTaskCount: 0,
        createdAt: action.payload.createdAt,
      })
    })

    // deletePlanning
    builder.addCase(deletePlanning.fulfilled, (state, action) => {
      state.summaries = state.summaries.filter(s => s.id !== action.payload)
      if (state.current?.id === action.payload) state.current = null
    })
  },
})

export const { clearCurrentPlanning, clearPlannings } = planningSlice.actions
export default planningSlice.reducer
