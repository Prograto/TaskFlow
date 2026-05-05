import Modal from '../common/Modal'
import { formatDate, priorityConfig, statusConfig, timeAgo, getInitials } from '../../utils/helpers'

export default function TaskDetailModal({ open, onClose, task, onEdit, onDelete }) {
  if (!task) return null
  const priorityCfg = priorityConfig[task.priority] || priorityConfig.medium
  const statusCfg = statusConfig[task.status] || statusConfig.todo

  return (
    <Modal open={open} onClose={onClose} title="Task Details" size="md">
      <div className="space-y-4">
        <div>
          <h3 className="text-base font-semibold text-[#f0f0f3] mb-1">{task.title}</h3>
          {task.description && <p className="text-sm text-[#9898a8] leading-relaxed">{task.description}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#18181b] rounded-lg p-3">
            <p className="text-[10px] text-[#5a5a68] mb-1">Status</p>
            <span className={"badge " + statusCfg.className}>{statusCfg.label}</span>
          </div>
          <div className="bg-[#18181b] rounded-lg p-3">
            <p className="text-[10px] text-[#5a5a68] mb-1">Priority</p>
            <span className={"badge " + priorityCfg.className}>{priorityCfg.label}</span>
          </div>
          <div className="bg-[#18181b] rounded-lg p-3">
            <p className="text-[10px] text-[#5a5a68] mb-1">Deadline</p>
            <p className="text-xs text-[#f0f0f3]">{formatDate(task.deadline) || '—'}</p>
          </div>
          <div className="bg-[#18181b] rounded-lg p-3">
            <p className="text-[10px] text-[#5a5a68] mb-1">Project</p>
            <p className="text-xs text-[#f0f0f3] truncate">{task.project_name || '—'}</p>
          </div>
        </div>

        {task.assigned_user && (
          <div className="bg-[#18181b] rounded-lg p-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-xs font-semibold text-indigo-400">
              {getInitials(task.assigned_user.name)}
            </div>
            <div>
              <p className="text-xs text-[#f0f0f3] font-medium">{task.assigned_user.name}</p>
              <p className="text-[10px] text-[#5a5a68]">{task.assigned_user.email}</p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between text-[10px] text-[#3a3a44]">
          <span>Created {timeAgo(task.created_at)}</span>
          <span>Updated {timeAgo(task.updated_at)}</span>
        </div>

        <div className="flex justify-between gap-2 pt-1 border-t border-[#2a2a30]">
          <button onClick={() => onDelete?.(task)} className="btn-danger text-xs px-3 py-1.5">Delete</button>
          <div className="flex gap-2">
            <button onClick={onClose} className="btn-secondary text-xs px-3 py-1.5">Close</button>
            <button onClick={() => onEdit?.(task)} className="btn-primary text-xs px-3 py-1.5">Edit</button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
