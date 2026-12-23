export const TASK_PRIORITIES = ['High', 'Medium', 'Low'];
export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed'];
export const DEFAULT_CATEGORIES = [
  'General',
  'Work',
  'Development',
  'Design',
  'Marketing',
  'Personal',
  'Finance',
  'Learning',
];

export const getStartOfTodayUTC = () => {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
};

export const isTaskOverdue = (task) => {
  if (!task || task.status === 'Completed' || !task.dueDate) return false;
  return new Date(task.dueDate).getTime() < getStartOfTodayUTC();
};

export const isTaskDueToday = (task) => {
  if (!task || task.status === 'Completed' || !task.dueDate) return false;
  const dueTime = new Date(task.dueDate).getTime();
  const start = getStartOfTodayUTC();
  const end = start + 24 * 60 * 60 * 1000 - 1;
  return dueTime >= start && dueTime <= end;
};

export const formatDate = (dateValue) => {
  if (!dateValue) return 'No due date';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'Invalid date';

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

export const formatDateForInput = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
};

export const getRelativeDueLabel = (task) => {
  if (!task?.dueDate) return '';
  if (task.status === 'Completed') return formatDate(task.dueDate);

  const due = new Date(task.dueDate);
  const dueUTC = Date.UTC(due.getUTCFullYear(), due.getUTCMonth(), due.getUTCDate());
  const todayUTC = getStartOfTodayUTC();
  const diffDays = Math.round((dueUTC - todayUTC) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    const abs = Math.abs(diffDays);
    return `${abs} day${abs === 1 ? '' : 's'} overdue`;
  }
  if (diffDays === 0) return 'Due today';
  if (diffDays === 1) return 'Due tomorrow';
  if (diffDays <= 7) return `In ${diffDays} days`;
  return formatDate(task.dueDate);
};

export const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const getPriorityStyles = (priority) => {
  switch (priority) {
    case 'High':
      return {
        badge: 'bg-rose-50 text-rose-700 border-rose-200',
        dot: 'bg-rose-500',
        bar: 'bg-rose-500',
      };
    case 'Medium':
      return {
        badge: 'bg-amber-50 text-amber-700 border-amber-200',
        dot: 'bg-amber-500',
        bar: 'bg-amber-500',
      };
    case 'Low':
    default:
      return {
        badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        dot: 'bg-emerald-500',
        bar: 'bg-emerald-500',
      };
  }
};

export const getStatusStyles = (status) => {
  switch (status) {
    case 'Completed':
      return {
        badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        dot: 'bg-emerald-500',
        select: 'bg-emerald-50 text-emerald-700 border-emerald-200 focus:ring-emerald-500/20',
      };
    case 'In Progress':
      return {
        badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        dot: 'bg-indigo-500',
        select: 'bg-indigo-50 text-indigo-700 border-indigo-200 focus:ring-indigo-500/20',
      };
    case 'Pending':
    default:
      return {
        badge: 'bg-slate-100 text-slate-700 border-slate-200',
        dot: 'bg-slate-400',
        select: 'bg-slate-100 text-slate-700 border-slate-200 focus:ring-slate-400/20',
      };
  }
};
