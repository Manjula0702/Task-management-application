import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Folder,
  Pencil,
  Trash2,
} from 'lucide-react';
import {
  TASK_STATUSES,
  formatDate,
  getPriorityStyles,
  getRelativeDueLabel,
  getStatusStyles,
  isTaskOverdue,
} from '../utils/formatters';

const TaskCard = ({ task, onEdit, onDelete, onStatusChange, updatingId }) => {
  const overdue = isTaskOverdue(task);
  const priorityStyle = getPriorityStyles(task.priority);
  const statusStyle = getStatusStyles(task.status);
  const isCompleted = task.status === 'Completed';
  const isUpdating = updatingId === task._id;

  return (
    <article
      className={`group relative flex flex-col rounded-2xl border bg-white p-5 shadow-xs transition-all duration-200 hover:shadow-md ${
        overdue
          ? 'border-rose-200 ring-1 ring-rose-100/70'
          : isCompleted
          ? 'border-slate-200/80 bg-slate-50/40'
          : 'border-slate-200/80 hover:border-indigo-200'
      }`}
    >
      {/* Top left accent bar for overdue or high priority */}
      {overdue && (
        <span className="absolute left-0 top-4 bottom-4 w-1 rounded-r-full bg-rose-500" />
      )}

      {/* Badges row */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${priorityStyle.badge}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${priorityStyle.dot}`} />
            {task.priority}
          </span>

          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
            <Folder className="h-3 w-3 text-slate-400" />
            {task.category || 'General'}
          </span>

          {overdue && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
              <AlertCircle className="h-3 w-3" />
              Overdue
            </span>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1 opacity-100 sm:opacity-80 sm:group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
            title="Edit task"
            aria-label={`Edit ${task.title}`}
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
            title="Delete task"
            aria-label={`Delete ${task.title}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Title & description */}
      <div className="flex items-start gap-2.5 flex-1">
        <button
          type="button"
          disabled={isUpdating}
          onClick={() =>
            onStatusChange(task, isCompleted ? 'Pending' : 'Completed')
          }
          className={`mt-0.5 shrink-0 rounded-full transition-colors ${
            isCompleted
              ? 'text-emerald-600 hover:text-emerald-700'
              : 'text-slate-300 hover:text-indigo-600'
          }`}
          title={isCompleted ? 'Mark as pending' : 'Mark as completed'}
          aria-label={
            isCompleted
              ? `Mark ${task.title} as pending`
              : `Mark ${task.title} as completed`
          }
        >
          <CheckCircle2 className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1">
          <h3
            className={`text-sm font-semibold leading-snug break-words ${
              isCompleted ? 'line-through text-slate-400' : 'text-slate-900'
            }`}
          >
            {task.title}
          </h3>
          {task.description ? (
            <p className="mt-1.5 text-xs text-slate-500 leading-relaxed line-clamp-2 break-words">
              {task.description}
            </p>
          ) : (
            <p className="mt-1.5 text-xs italic text-slate-400">
              No description added
            </p>
          )}
        </div>
      </div>

      {/* Footer row */}
      <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
        <div
          className={`flex items-center gap-1.5 text-xs font-medium ${
            overdue ? 'text-rose-600' : 'text-slate-500'
          }`}
          title={`Due: ${formatDate(task.dueDate)}`}
        >
          <Calendar className="h-3.5 w-3.5 shrink-0" />
          <span>{formatDate(task.dueDate)}</span>
          <span className="text-[11px] opacity-80">
            ({getRelativeDueLabel(task)})
          </span>
        </div>

        <select
          value={task.status}
          disabled={isUpdating}
          onChange={(e) => onStatusChange(task, e.target.value)}
          aria-label={`Change status for ${task.title}`}
          className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold focus:outline-none focus:ring-2 transition-colors ${statusStyle.select}`}
        >
          {TASK_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>
    </article>
  );
};

export default TaskCard;
