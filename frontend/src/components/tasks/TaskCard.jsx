import { formatDate, isOverdue, isDueSoon, priorityConfig, statusConfig, getInitials } from '../../utils/helpers'
import { MdAccessTime, MdCheckCircle, MdTaskAlt, MdWarningAmber } from 'react-icons/md'

export default function TaskCard({ task, onClick, onStatusChange, compact = false }) {
  const overdue = isOverdue(task.deadline, task.status)
  const dueSoon = isDueSoon(task.deadline, task.status)
  const priorityCfg = priorityConfig[task.priority] || priorityConfig.medium

  const handleStatusCycle = (e) => {
    e.stopPropagation()
    const order = ['todo', 'in_progress', 'done']
    const next = order[(order.indexOf(task.status) + 1) % order.length]
    onStatusChange?.(task.id, next)
  }

  return (
    <div onClick={() => onClick?.(task)} className="card-hover p-4 cursor-pointer animate-fade-in">
      <div className="flex items-start gap-2 mb-3">
        <button
          onClick={handleStatusCycle}
          className={`mt-0.5 w-4 h-4 rounded-full border flex-shrink-0 transition-all ${
            task.status === 'done' ? 'bg-emerald-500 border-emerald-500' :
            task.status === 'in_progress' ? 'border-blue-400 bg-blue-500/20' :
            'border-[#3a3a44] hover:border-[#5a5a68]'
          }`}
        >
          {task.status === 'done' && <MdCheckCircle className="w-3 h-3 text-white mx-auto" />}
        </button>
        <p className={`text-sm font-medium leading-snug flex-1 ${task.status === 'done' ? 'line-through text-[#5a5a68]' : 'text-[#f0f0f3]'}`}>
          {task.title}
        </p>
      </div>
      {!compact && task.description && (
        <p className="text-xs text-[#5a5a68] mb-3 line-clamp-2 pl-6">{task.description}</p>
      )}
      <div className="flex items-center gap-2 flex-wrap pl-6">
        <span className={"badge " + priorityCfg.className}>{priorityCfg.label}</span>
        {task.deadline && (
          <span className={"inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full " + (overdue ? 'text-rose-400 bg-rose-500/10' : dueSoon ? 'text-amber-400 bg-amber-500/10' : 'text-[var(--muted)] bg-[var(--surface-2)]')}>
            {overdue ? <MdWarningAmber className="h-3 w-3" /> : dueSoon ? <MdAccessTime className="h-3 w-3" /> : <MdTaskAlt className="h-3 w-3" />}
            {formatDate(task.deadline)}
          </span>
        )}
        {task.project_name && (
          <span className="text-[10px] text-[var(--muted)] bg-[var(--surface-2)] px-1.5 py-0.5 rounded-full truncate max-w-[120px]">{task.project_name}</span>
        )}
        {task.assigned_user && (
          <div className="ml-auto">
            <div className="w-5 h-5 rounded-full bg-[linear-gradient(135deg,var(--accent),var(--accent-2))] border border-white/10 flex items-center justify-center text-[9px] font-semibold text-white">
              {getInitials(task.assigned_user.name)}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
