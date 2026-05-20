import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Provider, useDispatch } from 'react-redux'
import store from './store'
import { fetchMe } from './store/slices/authSlice'
import { Layout, ProtectedRoute } from './components/Layout'
import LoginPage         from './pages/LoginPage'
import DashboardPage     from './pages/DashboardPage'
import ProjectsPage      from './pages/ProjectsPage'
import ProjectDetailPage from './pages/ProjectDetailPage'
import MyTasksPage       from './pages/MyTasksPage'

// Restore session on page load — if a token is in memory, fetch /me
function SessionRestorer({ children }) {
  const dispatch = useDispatch()
  useEffect(() => { dispatch(fetchMe()) }, [])
  return children
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <SessionRestorer>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          {/* All routes inside Layout require authentication */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard"          element={<DashboardPage />} />
              <Route path="/projects"           element={<ProjectsPage />} />
              <Route path="/projects/:id"       element={<ProjectDetailPage />} />
              <Route path="/my-tasks"           element={<MyTasksPage />} />
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </SessionRestorer>
    </BrowserRouter>
  )
}

export default function App() {
  return (
    <Provider store={store}>
      <AppRoutes />
    </Provider>
  )
}