import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { projectApi } from '@/services/api/projectApi'
import type {
  ProjectState,
  ProjectRequest,
  Project,
  UpdateProject,
  FetchProjectsParams,
} from './project.types'

const projectInitialState: ProjectState = {
  data: [],
  isLoading: false,
  isSaving: false,
  error: null,
  pagination: {
    currentPage: 0,
    pageSize: 20,
    totalElements: 0,
    totalPages: 0,
  },
}

export const createProject = createAsyncThunk<Project, ProjectRequest, { rejectValue: string }>(
  'projects/createProject',
  async (payload, { rejectWithValue }) => {
    try {
      return await projectApi.createProject(payload)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to create project'
      return rejectWithValue(message)
    }
  }
)

export const updateProject = createAsyncThunk<
  Project,
  UpdateProject,
  { state: { projects: ProjectState }; rejectValue: string }
>('projects/updateProject', async (payload, { getState, rejectWithValue }) => {
  const existing = getState().projects.data.find(project => project.id === payload.id)
  if (!existing) {
    return rejectWithValue(`Project with id ${payload.id} not found`)
  }
  try {
    return await projectApi.updateProject(payload)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to update project'
    return rejectWithValue(message)
  }
})

export const fetchProjects = createAsyncThunk<
  { projects: Project[]; pagination: ProjectState['pagination'] },
  FetchProjectsParams,
  { rejectValue: string }
>('projects/fetchProjects', async (params = {}, { rejectWithValue }) => {
  try {
    const response = await projectApi.fetchProjects(params)
    return {
      projects: response.content,
      pagination: {
        currentPage: response.page.number,
        pageSize: response.page.size,
        totalElements: response.page.totalElements,
        totalPages: response.page.totalPages,
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to fetch projects'
    return rejectWithValue(message)
  }
})

export const searchProjects = createAsyncThunk<
  { projects: Project[]; pagination: ProjectState['pagination'] },
  { query: string; page?: number; size?: number },
  { rejectValue: string }
>('projects/searchProjects', async ({ query, page = 0, size = 20 }, { rejectWithValue }) => {
  try {
    const response = await projectApi.searchProjects(query, page, size)
    return {
      projects: response.content,
      pagination: {
        currentPage: response.page.number,
        pageSize: response.page.size,
        totalElements: response.page.totalElements,
        totalPages: response.page.totalPages,
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to search projects'
    return rejectWithValue(message)
  }
})

export const deleteProject = createAsyncThunk<number, number, { rejectValue: string }>(
  'projects/deleteProject',
  async (projectId, { rejectWithValue }) => {
    try {
      await projectApi.deleteProject(projectId)
      return projectId
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to delete project'
      return rejectWithValue(message)
    }
  }
)

const projectSlice = createSlice({
  name: 'projects',
  initialState: projectInitialState,
  reducers: {},
  extraReducers: builder => {
    builder
      // Create Project
      .addCase(createProject.pending, state => {
        state.isSaving = true
        state.error = null
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.isSaving = false
        state.data.unshift(action.payload)
        state.pagination.totalElements += 1
      })
      .addCase(createProject.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload ?? action.error.message ?? 'Unable to create project'
      })

      // Update Project
      .addCase(updateProject.pending, state => {
        state.isSaving = true
        state.error = null
      })
      .addCase(updateProject.fulfilled, (state, action) => {
        state.isSaving = false
        const idx = state.data.findIndex(project => project.id === action.payload.id)
        if (idx !== -1) state.data[idx] = action.payload
      })
      .addCase(updateProject.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload ?? action.error.message ?? 'Unable to update project'
      })

      // Fetch Projects
      .addCase(fetchProjects.pending, state => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.isLoading = false
        state.data = action.payload.projects
        state.pagination = action.payload.pagination
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload ?? action.error.message ?? 'Unable to fetch projects'
      })

      // Search Projects
      .addCase(searchProjects.pending, state => {
        state.isLoading = true
        state.error = null
      })
      .addCase(searchProjects.fulfilled, (state, action) => {
        state.isLoading = false
        state.data = action.payload.projects
        state.pagination = action.payload.pagination
      })
      .addCase(searchProjects.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload ?? action.error.message ?? 'Unable to search projects'
      })

      // Delete Project
      .addCase(deleteProject.pending, state => {
        state.isSaving = true
        state.error = null
      })
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.isSaving = false
        state.data = state.data.filter(project => project.id !== action.payload)
        state.pagination.totalElements = Math.max(0, state.pagination.totalElements - 1)
      })
      .addCase(deleteProject.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload ?? action.error.message ?? 'Unable to delete project'
      })
  },
})

export const projectReducer = projectSlice.reducer
