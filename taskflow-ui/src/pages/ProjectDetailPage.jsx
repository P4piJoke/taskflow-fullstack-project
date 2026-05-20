import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProject, selectCurrentProject, updateProject } from '../store/slices/projectsAndTasksSlice'
import { fetchTasks, createTask, updateTask, deleteTask, selectTasksByProject, selectTasksStatus } from '../store/slices/projectsAndTasksSlice'
import { selectUser } from '../store/slices/authSlice'

const COLUMNS = ['TODO', 'IN_PROGRESS', 'DONE']
const COL_LABEL = { TODO: '📋 To Do', IN_PROGRESS: '🔄 In Progress', DONE: '✅ Done' }
const COL_COLOR = { TODO: '#f3f4f6', IN_PROGRESS: '#fffbeb', DONE: '#ecfdf5' }
const PRIORITY_COLOR = { LOW: '#6b7280', MEDIUM: '#3b82f6', HIGH: '#ef4444' }

export default function ProjectDetailPage() {
  const { id }    = useParams()
  const dispatch  = useDispatch()
  const project   = useSelector(selectCurrentProject)
  const tasks     = useSelector(selectTasksByProject(id))
  const taskStatus = useSelector(selectTasksStatus)
  const user      = useSelector(selectUser)

  const [showTaskForm, setShowTaskForm] = useState(false)
  const [taskForm, setTaskForm] = useState({ title: '', description: '', priority: 'MEDIUM' })
  const [editingTask, setEditingTask] = useState(null)

  useEffect(() => {
    dispatch(fetchProject(id))
    dispatch(fetchTasks(id))
  }, [id, dispatch])

  const handleCreateTask = async (e) => {
    e.preventDefault()
    await dispatch(createTask({ projectId: id, ...taskForm }))
    setTaskForm({ title: '', description: '', priority: 'MEDIUM' })
    setShowTaskForm(false)
  }

  const handleStatusChange = (task, status) => {
    dispatch(updateTask({ id: task.id, status }))
  }

  const handleDeleteTask = (taskId) => {
    if (window.confirm('Delete this task?')) dispatch(deleteTask(taskId))
  }

  if (!project) return <p style={{ color: '#6b7280' }}>Loading…</p>

  const tasksByStatus = COLUMNS.reduce((acc, col) => {
    acc[col] = tasks.filter(t => t.status === col)
    return acc
  }, {})

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <Link to="/projects" style={{ fontSize: 13, color: '#6b7280', textDecoration: 'none' }}>← Projects</Link>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>{project.name}</h2>
            <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: 14 }}>{project.description}</p>
          </div>
          <button onClick={() => setShowTaskForm(v => !v)} style={primaryBtn}>
            {showTaskForm ? 'Cancel' : '+ Add Task'}
          </button>
        </div>
      </div>

      {/* Task create form */}
      {showTaskForm && (
        <form onSubmit={handleCreateTask} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 22, marginBottom: 24 }}>
          <h3 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 600 }}>New Task</h3>
          <input
            value={taskForm.title} onChange={e => setTaskForm(p => ({ ...p, title: e.target.value }))}
            placeholder="Task title *" style={inputStyle} required
          />
          <input
            value={taskForm.description} onChange={e => setTaskForm(p => ({ ...p, description: e.target.value }))}
            placeholder="Description" style={inputStyle}
          />
          <select value={taskForm.priority} onChange={e => setTaskForm(p => ({ ...p, priority: e.target.value }))} style={inputStyle}>
            <option value="LOW">Low Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="HIGH">High Priority</option>
          </select>
          <button type="submit" style={primaryBtn}>Create Task</button>
        </form>
      )}

      {/* Kanban board */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        {COLUMNS.map(col => (
          <div key={col} style={{ background: COL_COLOR[col], borderRadius: 12, padding: 16, minHeight: 300 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <span style={{ fontWeight: 600, fontSize: 14 }}>{COL_LABEL[col]}</span>
              <span style={{ fontSize: 12, color: '#6b7280', background: '#fff', padding: '1px 8px', borderRadius: 99 }}>
                {tasksByStatus[col].length}
              </span>
            </div>

            {tasksByStatus[col].map(task => (
              <div key={task.id} style={{ background: '#fff', borderRadius: 10, padding: 14, marginBottom: 10, boxShadow: '0 1px 2px rgba(0,0,0,0.06)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                  <span style={{ fontSize: 14, fontWeight: 500, color: '#111827', flex: 1 }}>{task.title}</span>
                  <button onClick={() => handleDeleteTask(task.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#d1d5db', fontSize: 16, lineHeight: 1, padding: '0 0 0 6px' }}>×</button>
                </div>

                {task.description && (
                  <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 10px' }}>{task.description}</p>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: PRIORITY_COLOR[task.priority] }}>
                    {task.priority}
                  </span>
                  <select
                    value={task.status}
                    onChange={e => handleStatusChange(task, e.target.value)}
                    style={{ fontSize: 11, border: '1px solid #e5e7eb', borderRadius: 6, padding: '2px 6px', cursor: 'pointer', background: '#fff' }}
                  >
                    <option value="TODO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="DONE">Done</option>
                  </select>
                </div>
              </div>
            ))}

            {tasksByStatus[col].length === 0 && (
              <p style={{ fontSize: 13, color: '#9ca3af', textAlign: 'center', marginTop: 24 }}>No tasks</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

const primaryBtn = { padding: '9px 18px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' }
const inputStyle = { display: 'block', width: '100%', padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, marginBottom: 10, boxSizing: 'border-box' }