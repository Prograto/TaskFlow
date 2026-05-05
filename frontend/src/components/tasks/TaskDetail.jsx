import Modal from '../common/Modal'
import { priorityConfig, statusConfig, formatDate, formatDateTime, timeAgo, isOverdue, getInitials } from '../../utils/helpers'
import { tasksAPI } from '../../api/client'
import toast from 'react-hot-toast'
import { useState } from 'react'

export default function TaskDetail({ task, open, onClose, onEdit, onDelete, onRefresh }) {
  const [deletingId, setDeletingId] = useState(null)
  if (!task) return null

  const priority = priorityConfig[task.priority] || priorityConfig.medium
  const status = statusConfig[task.status] || statusConfig.todo
  const overdue = isOverdue(task.deadline, task.status)

  const handleDelete = async () => {
    if (!confirm('Delete this task?')) return
    setDeletingId(task.id)
    try {
      await tasksAPI.delete(task.id)
      toast.success('Task deleted')
      onClose()
      onRefresh?.()
    } catch {
      toast.error('Failed to delete')
    } finally {
      setDeletingId(null)
    }
  }

  const handleStatusChange = async (newStatus) => {
    try {
      await tasksAPI.updateStatus(task.id, newStatus)
      toast.success('Status updated')
      onRefresh?.()
      onClose()
    } catch {
      toast.error('Failed to update status')
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Task Details" size="lg">
      <div className="space-y-5">
        {/* Title + badges */}
        <div>
          <div className="flex items-start gap-3 mb-3">
            <h3 className="text-base font-semibold text-[#f0f0f3] flex-1 leading-snug">{task.title}</h3>
            <span className={`badge flex-shrink-0 ${priority.className}`}>{priority.label}</span>
          </div>
          {task.description && (
            <p className="text-sm text-[#9898a8] leading-relaxed">{task.description}</p>
          )}
        </div>

        {/* Meta grid */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Status', value: <span className={`badge ${status.className}`}>{status.label}</span> },
            { label: 'Project', value: task.project_name || '—' },
            { label: 'Assigned To', value: task.assigned_user ? (
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-[8px] font-bold text-indigo-400">
                  {getInitials(task.assigned_user.name)}
                </div>
                <span>{task.assigned_user.name}</span>
              </div>
            ) : 'Unassigned' },
            { label: 'Deadline', value: task.deadline ? (
              <span className={overdue ? 'text-red-400' : ''}>{formatDate(task.deadline)}{overdue ? ' (Overdue)' : ''}</span>
            ) : '—' },
            { label: 'Created', value: timeAgo(task.created_at) },
            { label: 'Updated', value: timeAgo(task.updated_at) },
          ].map(({ label, value }) => (
            <div key={label} className="bg-[#0e0e10] rounded-lg p-3">
              <p className="text-[10px] text-[#5a5a68] mb-1 font-medium uppercase tracking-wider">{label}</p>
              <div className="text-xs text-[#f0f0f3]">{value}</div>
            </div>
          ))}
        </div>

        {/* Quick status change */}
        <div>
          <p className="label mb-2">Change Status</p>
          <div className="flex gap-2">
            {['todo', 'in_progress', 'done'].map(s => (
              <button
                key={s}
                onClick={() => handleStatusChange(s)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                  task.status === s
                    ? statusConfig[s].className + ' opacity-100'
                    : 'border-[#2a2a30] text-[#5a5a68] hover:border-[#3a3a44] hover:text-[#9898a8]'
                }`}
              >
                {statusConfig[s].label}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-between pt-2 border-t border-[#2a2a30]">
          <button onClick={handleDelete} disabled={deletingId} className="btn-danger">
            {deletingId ? 'Deleting...' : 'Delete Task'}
          </button>
          <button onClick={() => { onClose(); onEdit?.(task) }} className="btn-primary">
            Edit Task
          </button>
        </div>
      </div>
    </Modal>
  )
}
