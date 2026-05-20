import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchMyTasks, updateTask, selectMyTasks } from '../store/slices/projectsAndTasksSlice'

const PRIORITY_COLOR = { LOW: '#6b7280', MEDIUM: '#3b82f6', HIGH: '#ef4444' }
const STATUS_BG      = { TODO: '#f3f4f6', IN_PROGRESS: '#fffbeb', DONE: '#ecfdf5' }
const STATUS_COLOR   = { TODO: '#374151', IN_PROGRESS: '#92400e', DONE: '#065f46' }

export default function MyTasksPage() {
  const dispatch = useDispatch()
  const tasks    = useSelector(selectMyTasks)

  useEffect(() => { dispatch(fetchMyTasks()) }, [dispatch])

  const handleStatus = (task, status) => dispatch(updateTask({ id: task.id, status }))

  return (
    <div>
      <h2 style={{ fontSize: 22, fontWeight: 700, color: '#111827', marginBottom: 24, marginTop: 0 }}>
        My Tasks
      </h2>

      {tasks.length === 0 ? (
        <p style={{ color: '#9ca3af' }}>No tasks assigned to you yet.</p>
      ) : (
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, overflow: 'hidden' }}>
          {tasks.map((task, i) => (
            <div key={task.id} style={{
              display: 'flex', alignItems: 'center', gap: 16, padding: '14px 20px',
              borderBottom: i < tasks.length - 1 ? '1px solid #f3f4f6' : 'none',
            }}>
              {/* Priority dot */}
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: PRIORITY_COLOR[task.priority], flexShrink: 0 }} />

              {/* Title + description */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 500, color: '#111827', marginBottom: 2 }}>{task.title}</div>
                {task.description && (
                  <div style={{ fontSize: 12, color: '#9ca3af', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {task.description}
                  </div>
                )}
              </div>

              {/* Priority badge */}
              <span style={{ fontSize: 11, fontWeight: 600, color: PRIORITY_COLOR[task.priority], width: 52, textAlign: 'right' }}>
                {task.priority}
              </span>

              {/* Status selector */}
              <select
                value={task.status}
                onChange={e => handleStatus(task, e.target.value)}
                style={{
                  fontSize: 12, fontWeight: 600,
                  padding: '4px 10px', borderRadius: 99,
                  border: 'none', cursor: 'pointer',
                  background: STATUS_BG[task.status],
                  color: STATUS_COLOR[task.status],
                }}
              >
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}