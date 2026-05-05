import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import Layout from '../components/layout/Layout'
import KanbanBoard from '../components/tasks/KanbanBoard'
import TaskCard from '../components/tasks/TaskCard'
import TaskFormModal from '../components/tasks/TaskFormModal'
import TaskDetailModal from '../components/tasks/TaskDetailModal'
import { tasksAPI, projectsAPI, usersAPI } from '../api/client'
import { MdAdd, MdGridView, MdViewList, MdAssignment } from 'react-icons/md'
import toast from 'react-hot-toast'

const VIEWS = ['kanban', 'list']

export default function TasksPage() {
  const [searchParams] = useSearchParams()
  const [tasks, setTasks] = useState([])
  const [projects, setProjects] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('kanban')
  const [filters, setFilters] = useState({
    project_id: searchParams.get('project') || '',
    status: '',
    priority: '',
  })
  const [showForm, setShowForm] = useState(false)
  const [editTask, setEditTask] = useState(null)
  const [detailTask, setDetailTask] = useState(null)

  const loadTasks = useCallback(() => {
    const params = {}
    if (filters.project_id) params.project_id = filters.project_id
    if (filters.status) params.status = filters.status
    if (filters.priority) params.priority = filters.priority
    return tasksAPI.list(params).then(r => setTasks(r.data))
  }, [filters])

  useEffect(() => {
    Promise.all([projectsAPI.list(), usersAPI.list()])
      .then(([p, u]) => { setProjects(p.data); setUsers(u.data) })
  }, [])

  useEffect(() => {
    setLoading(true)
    loadTasks().catch(() => toast.error('Failed to load tasks')).finally(() => setLoading(false))
  }, [loadTasks])

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const updated = await tasksAPI.updateStatus(taskId, newStatus)
      setTasks(ts => ts.map(t => t.id === taskId ? updated.data : t))
      toast.success('Status updated')
    } catch { toast.error('Failed to update status') }
  }

  const handleCreate = async (data) => {
    const r = await tasksAPI.create(data)
    setTasks(ts => [r.data, ...ts])
    toast.success('Task created')
  }

  const handleUpdate = async (data) => {
    const r = await tasksAPI.update(editTask.id, data)
    setTasks(ts => ts.map(t => t.id === editTask.id ? r.data : t))
    toast.success('Task updated')
  }

  const handleDelete = async (task) => {
    if (!confirm('Delete this task?')) return
    await tasksAPI.delete(task.id)
    setTasks(ts => ts.filter(t => t.id !== task.id))
    setDetailTask(null)
    toast.success('Task deleted')
  }

  const setFilter = k => e => setFilters(f => ({ ...f, [k]: e.target.value }))

  return (
    <Layout title="Tasks">
      <div className="max-w-7xl">
        {/* Toolbar */}
        <div className="flex items-center gap-3 mb-5 flex-wrap">
          {/* Filters */}
          <select className="input !w-auto text-xs" value={filters.project_id} onChange={setFilter('project_id')}>
            <option value="">All Projects</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select className="input !w-auto text-xs" value={filters.status} onChange={setFilter('status')}>
            <option value="">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <select className="input !w-auto text-xs" value={filters.priority} onChange={setFilter('priority')}>
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <div className="ml-auto flex items-center gap-2">
            {/* View toggle */}
            <div className="flex bg-[var(--surface-2)] border border-[var(--border)] rounded-xl p-0.5">
              {VIEWS.map(v => (
                <button key={v} onClick={() => setView(v)} className={"inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors capitalize " + (view === v ? 'bg-[var(--surface-3)] text-[var(--text)]' : 'text-[var(--muted)] hover:text-[var(--text)]')}>
                  {v === 'kanban' ? <MdGridView className="h-4 w-4" /> : <MdViewList className="h-4 w-4" />}
                  {v === 'kanban' ? 'Board' : 'List'}
                </button>
              ))}
            </div>
            <button onClick={() => { setEditTask(null); setShowForm(true) }} className="btn-primary flex items-center gap-1.5 text-xs">
              <MdAdd className="h-4 w-4" />
              New Task
            </button>
          </div>
        </div>

        {/* Count */}
        <p className="text-xs text-[var(--muted)] mb-4">{tasks.length} task{tasks.length !== 1 ? 's' : ''}</p>

        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="card p-12 text-center">
            <MdAssignment className="mx-auto mb-3 h-10 w-10 text-[var(--accent)]" />
            <p className="text-sm text-[var(--text)] mb-1">No tasks found</p>
            <p className="text-xs text-[var(--muted)] mb-4">Create your first task or adjust filters</p>
            <button onClick={() => setShowForm(true)} className="btn-primary">Create Task</button>
          </div>
        ) : view === 'kanban' ? (
          <KanbanBoard tasks={tasks} onStatusChange={handleStatusChange} onTaskClick={setDetailTask} />
        ) : (
          <div className="space-y-2">
            {tasks.map(task => (
              <TaskCard key={task.id} task={task} onClick={setDetailTask} onStatusChange={handleStatusChange} />
            ))}
          </div>
        )}
      </div>

      <TaskFormModal
        open={showForm}
        onClose={() => { setShowForm(false); setEditTask(null) }}
        onSubmit={editTask ? handleUpdate : handleCreate}
        projects={projects}
        users={users}
        initialTask={editTask}
        initialProjectId={filters.project_id}
      />
      <TaskDetailModal
        open={!!detailTask && !showForm}
        onClose={() => setDetailTask(null)}
        task={detailTask}
        onEdit={t => { setEditTask(t); setDetailTask(null); setShowForm(true) }}
        onDelete={handleDelete}
      />
    </Layout>
  )
}
