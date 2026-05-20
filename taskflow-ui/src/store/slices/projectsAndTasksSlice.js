import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import client from '../../api/client'

// ═══════════════════════════════════════════════════════════════════════════
// PROJECTS SLICE
// ═══════════════════════════════════════════════════════════════════════════

export const fetchProjects = createAsyncThunk(
  'projects/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await client.get('/projects')
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message ?? 'Failed to load projects')
    }
  }
)

export const fetchProject = createAsyncThunk(
  'projects/fetchOne',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await client.get(`/projects/${id}`)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message ?? 'Project not found')
    }
  }
)

export const createProject = createAsyncThunk(
  'projects/create',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await client.post('/projects', payload)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message ?? 'Failed to create project')
    }
  }
)

export const updateProject = createAsyncThunk(
  'projects/update',
  async ({ id, ...payload }, { rejectWithValue }) => {
    try {
      const { data } = await client.put(`/projects/${id}`, payload)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message ?? 'Failed to update project')
    }
  }
)

export const deleteProject = createAsyncThunk(
  'projects/delete',
  async (id, { rejectWithValue }) => {
    try {
      await client.delete(`/projects/${id}`)
      return id
    } catch (err) {
      return rejectWithValue(err.response?.data?.message ?? 'Failed to delete project')
    }
  }
)

const projectsSlice = createSlice({
  name: 'projects',
  initialState: { items: [], current: null, status: 'idle', error: null },
  reducers: {
    clearCurrent: (state) => { state.current = null },
  },
  extraReducers: (builder) => {
    const loading  = (state) => { state.status = 'loading' }
    const failed   = (state, { payload }) => { state.status = 'failed'; state.error = payload }

    builder
      .addCase(fetchProjects.pending,   loading)
      .addCase(fetchProjects.fulfilled, (state, { payload }) => { state.status = 'succeeded'; state.items = payload })
      .addCase(fetchProjects.rejected,  failed)

      .addCase(fetchProject.pending,    loading)
      .addCase(fetchProject.fulfilled,  (state, { payload }) => { state.status = 'succeeded'; state.current = payload })
      .addCase(fetchProject.rejected,   failed)

      .addCase(createProject.fulfilled, (state, { payload }) => { state.items.unshift(payload) })
      .addCase(updateProject.fulfilled, (state, { payload }) => {
        state.items = state.items.map(p => p.id === payload.id ? payload : p)
        if (state.current?.id === payload.id) state.current = payload
      })
      .addCase(deleteProject.fulfilled, (state, { payload: id }) => {
        state.items = state.items.filter(p => p.id !== id)
      })
  },
})

export const { clearCurrent: clearCurrentProject } = projectsSlice.actions
export const selectProjects       = (s) => s.projects.items
export const selectCurrentProject = (s) => s.projects.current
export const selectProjectsStatus = (s) => s.projects.status
export const projectsReducer = projectsSlice.reducer


// ═══════════════════════════════════════════════════════════════════════════
// TASKS SLICE
// ═══════════════════════════════════════════════════════════════════════════

export const fetchTasks = createAsyncThunk(
  'tasks/fetchByProject',
  async (projectId, { rejectWithValue }) => {
    try {
      const { data } = await client.get(`/projects/${projectId}/tasks`)
      return { projectId, tasks: data }
    } catch (err) {
      return rejectWithValue(err.response?.data?.message ?? 'Failed to load tasks')
    }
  }
)

export const createTask = createAsyncThunk(
  'tasks/create',
  async ({ projectId, ...payload }, { rejectWithValue }) => {
    try {
      const { data } = await client.post(`/projects/${projectId}/tasks`, payload)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message ?? 'Failed to create task')
    }
  }
)

export const updateTask = createAsyncThunk(
  'tasks/update',
  async ({ id, ...payload }, { rejectWithValue }) => {
    try {
      const { data } = await client.put(`/tasks/${id}`, payload)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message ?? 'Failed to update task')
    }
  }
)

export const deleteTask = createAsyncThunk(
  'tasks/delete',
  async (id, { rejectWithValue }) => {
    try {
      await client.delete(`/tasks/${id}`)
      return id
    } catch (err) {
      return rejectWithValue(err.response?.data?.message ?? 'Failed to delete task')
    }
  }
)

export const fetchMyTasks = createAsyncThunk(
  'tasks/fetchMy',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await client.get('/tasks/my')
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message)
    }
  }
)

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: {
    byProject: {},    // { [projectId]: Task[] }
    myTasks:   [],
    status:    'idle',
    error:     null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending,   (state) => { state.status = 'loading' })
      .addCase(fetchTasks.fulfilled, (state, { payload: { projectId, tasks } }) => {
        state.status = 'succeeded'
        state.byProject[projectId] = tasks
      })
      .addCase(fetchTasks.rejected,  (state, { payload }) => { state.status = 'failed'; state.error = payload })

      .addCase(createTask.fulfilled, (state, { payload }) => {
        const list = state.byProject[payload.projectId] ?? []
        state.byProject[payload.projectId] = [payload, ...list]
      })
      .addCase(updateTask.fulfilled, (state, { payload }) => {
        const list = state.byProject[payload.projectId] ?? []
        state.byProject[payload.projectId] = list.map(t => t.id === payload.id ? payload : t)
      })
      .addCase(deleteTask.fulfilled, (state, { payload: id }) => {
        Object.keys(state.byProject).forEach(pid => {
          state.byProject[pid] = state.byProject[pid].filter(t => t.id !== id)
        })
      })
      .addCase(fetchMyTasks.fulfilled, (state, { payload }) => { state.myTasks = payload })
  },
})

export const selectTasksByProject = (projectId) => (s) => s.tasks.byProject[projectId] ?? []
export const selectMyTasks        = (s) => s.tasks.myTasks
export const selectTasksStatus    = (s) => s.tasks.status
export const tasksReducer = tasksSlice.reducer