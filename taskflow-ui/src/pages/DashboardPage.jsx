import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectUser } from '../store/slices/authSlice'
import client from '../api/client'

const STATUS_COLOR = { TODO: '#6b7280', IN_PROGRESS: '#f59e0b', DONE: '#10b981' }
const PRIORITY_COLOR = { LOW: '#6b7280', MEDIUM: '#3b82f6', HIGH: '#ef4444' }

export default function DashboardPage() {
  const user = useSelector(selectUser)
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    client.get('/dashboard/stats')
      .then(r => setStats(r.data))
      .catch(() => setError('Failed to load stats'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p style={{ color: '#6b7280' }}>Loading…</p>
  if (error)   return <p style={{ color: '#dc2626' }}>{error}</p>

  return (
    <div>
      <h2 style={heading}>Welcome back, {user?.username} 👋</h2>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 32 }}>
        {[
          { label: 'Projects',    value: stats.totalProjects,   color: '#4f46e5' },
          { label: 'Total Tasks', value: stats.totalTasks,      color: '#0891b2' },
          { label: 'To Do',       value: stats.todoTasks,       color: '#6b7280' },
          { label: 'In Progress', value: stats.inProgressTasks, color: '#f59e0b' },
          { label: 'Done',        value: stats.doneTasks,       color: '#10b981' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20 }}>
            <div style={{ fontSize: 28, fontWeight: 700, color }}>{value}</div>
            <div style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      {stats.totalTasks > 0 && (
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24, marginBottom: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 14, fontWeight: 500 }}>Overall Progress</span>
            <span style={{ fontSize: 14, color: '#6b7280' }}>
              {Math.round((stats.doneTasks / stats.totalTasks) * 100)}%
            </span>
          </div>
          <div style={{ background: '#f3f4f6', borderRadius: 99, height: 8 }}>
            <div style={{
              background: '#10b981', borderRadius: 99, height: 8,
              width: `${(stats.doneTasks / stats.totalTasks) * 100}%`,
              transition: 'width 0.5s ease',
            }} />
          </div>
        </div>
      )}

      {/* Recent Tasks */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Recent Activity</h3>
          <Link to="/projects" style={{ fontSize: 13, color: '#4f46e5', textDecoration: 'none' }}>View all projects →</Link>
        </div>

        {stats.recentTasks.length === 0
          ? <p style={{ color: '#9ca3af', fontSize: 14 }}>No tasks yet. Create a project to get started.</p>
          : stats.recentTasks.map(task => (
            <div key={task.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: STATUS_COLOR[task.status], flexShrink: 0 }} />
              <span style={{ flex: 1, fontSize: 14, color: '#111827' }}>{task.title}</span>
              <span style={{ fontSize: 11, fontWeight: 600, color: PRIORITY_COLOR[task.priority], background: '#f9fafb', padding: '2px 8px', borderRadius: 99 }}>
                {task.priority}
              </span>
              <span style={{ fontSize: 11, color: '#9ca3af' }}>{task.status.replace('_', ' ')}</span>
            </div>
          ))
        }
      </div>
    </div>
  )
}

const heading = { fontSize: 22, fontWeight: 700, color: '#111827', marginBottom: 24, marginTop: 0 }