import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import TaskCard from './TaskCard'

const COLUMNS = [
  { id: 'todo', label: 'To Do', color: 'text-slate-400', dot: 'bg-slate-400' },
  { id: 'in_progress', label: 'In Progress', color: 'text-blue-400', dot: 'bg-blue-400' },
  { id: 'done', label: 'Done', color: 'text-emerald-400', dot: 'bg-emerald-400' },
]

export default function KanbanBoard({ tasks, onStatusChange, onTaskClick }) {
  const grouped = {
    todo: tasks.filter(t => t.status === 'todo'),
    in_progress: tasks.filter(t => t.status === 'in_progress'),
    done: tasks.filter(t => t.status === 'done'),
  }

  const handleDragEnd = (result) => {
    if (!result.destination) return
    const { draggableId, destination } = result
    const newStatus = destination.droppableId
    const task = tasks.find(t => t.id === draggableId)
    if (task && task.status !== newStatus) {
      onStatusChange(draggableId, newStatus)
    }
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-3 gap-4">
        {COLUMNS.map(col => (
          <div key={col.id} className="flex flex-col">
            <div className="flex items-center gap-2 mb-3 px-1">
              <div className={"w-2 h-2 rounded-full " + col.dot} />
              <span className={"text-xs font-semibold " + col.color}>{col.label}</span>
              <span className="ml-auto text-xs text-[var(--muted)] bg-[var(--surface-2)] px-1.5 py-0.5 rounded-md">{grouped[col.id].length}</span>
            </div>
            <Droppable droppableId={col.id}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={"flex-1 rounded-2xl p-2 space-y-2 min-h-[200px] transition-colors border " + (snapshot.isDraggingOver ? 'bg-[var(--surface-2)] border-dashed border-[var(--accent)]' : 'bg-[var(--surface)] border-[var(--border)]')}
                >
                  {grouped[col.id].map((task, index) => (
                    <Draggable key={task.id} draggableId={task.id} index={index}>
                      {(provided, snapshot) => (
                        <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} className={snapshot.isDragging ? 'shadow-2xl shadow-black/50 rotate-1' : ''}>
                          <TaskCard task={task} onClick={onTaskClick} onStatusChange={onStatusChange} compact />
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                  {grouped[col.id].length === 0 && !snapshot.isDraggingOver && (
                    <div className="flex items-center justify-center h-24 text-xs text-[var(--muted-3)] border border-dashed border-[var(--border)] rounded-xl">Drop tasks here</div>
                  )}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  )
}
