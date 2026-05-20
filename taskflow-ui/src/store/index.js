import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import { projectsReducer, tasksReducer } from './slices/projectsAndTasksSlice'

const store = configureStore({
  reducer: {
    auth:     authReducer,
    projects: projectsReducer,
    tasks:    tasksReducer,
  },
})

export default store