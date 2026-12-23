import { useEffect, useState } from 'react';
import { Calendar, Folder, Loader2, X } from 'lucide-react';
import {
  DEFAULT_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
  formatDateForInput,
} from '../utils/formatters';
import { getErrorMessage } from '../services/api';

const getInitialFormState = (task) => {
  if (task) {
    return {
      title: task.title || '',
      description: task.description || '',
      dueDate: formatDateForInput(task.dueDate),
      priority: task.priority || 'Medium',
      status: task.status || 'Pending',
      category: task.category || 'General',
    };
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  return {
    title: '',
    description: '',
    dueDate: tomorrow.toISOString().split('T')[0],
    priority: 'Medium',
    status: 'Pending',
    category: 'Work',
  };
};

const TaskModal = ({ isOpen, task, onClose, onSubmit }) => {
  const isEditing = Boolean(task);
  const [formData, setFormData] = useState(() => getInitialFormState(task));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData(getInitialFormState(task));
      setErrors({});
      setSubmitError('');
    }
  }, [isOpen, task]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const validate = () => {
    const nextErrors = {};
    if (!formData.title.trim() || formData.title.trim().length < 2) {
      nextErrors.title = 'Task title must be at least 2 characters long.';
    } else if (formData.title.trim().length > 140) {
      nextErrors.title = 'Task title cannot exceed 140 characters.';
    }

    if (formData.description.trim().length > 2000) {
      nextErrors.description = 'Description cannot exceed 2000 characters.';
    }

    if (!formData.dueDate) {
      nextErrors.dueDate = 'Please select a due date.';
    }

    if (!TASK_PRIORITIES.includes(formData.priority)) {
      nextErrors.priority = 'Please select a valid priority.';
    }

    if (!TASK_STATUSES.includes(formData.status)) {
      nextErrors.status = 'Please select a valid status.';
    }

    if (formData.category.trim().length > 60) {
      nextErrors.category = 'Category cannot exceed 60 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (submitError) setSubmitError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError('');

    try {
      await onSubmit({
        title: formData.title.trim(),
        description: formData.description.trim(),
        dueDate: formData.dueDate,
        priority: formData.priority,
        status: formData.status,
        category: formData.category.trim() || 'General',
      });
      onClose();
    } catch (err) {
      const apiErrors = err?.response?.data?.errors;
      if (apiErrors) {
        setErrors(apiErrors);
      }
      setSubmitError(getErrorMessage(err, 'Could not save task. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={() => !submitting && onClose()}
    >
      <div
        className="animate-scale-in w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2
              id="task-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              {isEditing ? 'Edit Task' : 'Create New Task'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEditing
                ? 'Update task details, status, priority, or due date.'
                : 'Add a new task to your workspace to track progress.'}
            </p>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
          {submitError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {submitError}
            </div>
          )}

          {/* Title */}
          <div>
            <label
              htmlFor="task-title"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              value={formData.title}
              onChange={handleChange('title')}
              placeholder="e.g., Finalize Q1 product roadmap"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                errors.title
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
              }`}
              autoFocus
            />
            {errors.title && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.title}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="task-description"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Description
            </label>
            <textarea
              id="task-description"
              rows={3}
              value={formData.description}
              onChange={handleChange('description')}
              placeholder="Add key details, checklist items, or context..."
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all resize-none ${
                errors.description
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.description}
              </p>
            )}
          </div>

          {/* Due Date & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="task-dueDate"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Due Date <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="task-dueDate"
                  type="date"
                  value={formData.dueDate}
                  onChange={handleChange('dueDate')}
                  className={`w-full rounded-xl border pl-9 pr-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 transition-all ${
                    errors.dueDate
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                  }`}
                />
              </div>
              {errors.dueDate && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.dueDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="task-category"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Category
              </label>
              <div className="relative">
                <Folder className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="task-category"
                  type="text"
                  list="taskflow-categories"
                  value={formData.category}
                  onChange={handleChange('category')}
                  placeholder="e.g., Work, Design"
                  className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                />
                <datalist id="taskflow-categories">
                  {DEFAULT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>
              {errors.category && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.category}
                </p>
              )}
            </div>
          </div>

          {/* Priority & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="task-priority"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Priority
              </label>
              <select
                id="task-priority"
                value={formData.priority}
                onChange={handleChange('priority')}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
              >
                {TASK_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-status"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Status
              </label>
              <select
                id="task-status"
                value={formData.status}
                onChange={handleChange('status')}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
              >
                {TASK_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-70 transition-all"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEditing ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;
