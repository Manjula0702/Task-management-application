import { AlertCircle, Calendar, Pencil, Trash2 } from 'lucide-react';
import {
  TASK_STATUSES,
  formatDate,
  getPriorityStyles,
  getStatusStyles,
  isTaskOverdue,
} from '../utils/formatters';

const TaskTable = ({ tasks, onEdit, onDelete, onStatusChange, updatingId }) => {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3.5">Task</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">Priority</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Due Date</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {tasks.map((task) => {
              const overdue = isTaskOverdue(task);
              const priorityStyle = getPriorityStyles(task.priority);
              const statusStyle = getStatusStyles(task.status);
              const isCompleted = task.status === 'Completed';
              const isUpdating = updatingId === task._id;

              return (
                <tr
                  key={task._id}
                  className={`transition-colors ${
                    overdue
                      ? 'bg-rose-50/30 hover:bg-rose-50/60'
                      : 'hover:bg-slate-50/80'
                  }`}
                >
                  <td className="px-5 py-4 max-w-xs">
                    <div className="flex flex-col">
                      <span
                        className={`font-semibold leading-snug ${
                          isCompleted
                            ? 'line-through text-slate-400'
                            : 'text-slate-900'
                        }`}
                      >
                        {task.title}
                      </span>
                      {task.description && (
                        <span className="mt-0.5 text-xs text-slate-500 line-clamp-1">
                          {task.description}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-4">
                    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                      {task.category || 'General'}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${priorityStyle.badge}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${priorityStyle.dot}`} />
                      {task.priority}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <select
                      value={task.status}
                      disabled={isUpdating}
                      onChange={(e) => onStatusChange(task, e.target.value)}
                      aria-label={`Change status for ${task.title}`}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold focus:outline-none focus:ring-2 transition-colors ${statusStyle.select}`}
                    >
                      {TASK_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="px-4 py-4 whitespace-nowrap">
                    <div
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        overdue ? 'text-rose-600' : 'text-slate-600'
                      }`}
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{formatDate(task.dueDate)}</span>
                      {overdue && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700 ml-1">
                          <AlertCircle className="h-2.5 w-2.5" />
                          Overdue
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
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
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TaskTable;
