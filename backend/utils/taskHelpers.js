const getStartOfTodayUTC = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
};

const getEndOfTodayUTC = () => {
  const start = getStartOfTodayUTC();
  return new Date(start.getTime() + 24 * 60 * 60 * 1000 - 1);
};

const isTaskOverdue = (task) => {
  if (!task || task.status === 'Completed' || !task.dueDate) return false;
  const startOfToday = getStartOfTodayUTC().getTime();
  return new Date(task.dueDate).getTime() < startOfToday;
};

const isTaskDueToday = (task) => {
  if (!task || task.status === 'Completed' || !task.dueDate) return false;
  const dueTime = new Date(task.dueDate).getTime();
  const start = getStartOfTodayUTC().getTime();
  const end = getEndOfTodayUTC().getTime();
  return dueTime >= start && dueTime <= end;
};

const escapeRegex = (value = '') =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const PRIORITY_WEIGHT = {
  High: 3,
  Medium: 2,
  Low: 1,
};

const computeDashboardStats = (tasks) => {
  const total = tasks.length;
  let pending = 0;
  let inProgress = 0;
  let completed = 0;
  let overdue = 0;
  let dueToday = 0;

  const byPriority = { High: 0, Medium: 0, Low: 0 };
  const categoryMap = {};

  for (const task of tasks) {
    if (task.status === 'Pending') pending += 1;
    else if (task.status === 'In Progress') inProgress += 1;
    else if (task.status === 'Completed') completed += 1;

    if (isTaskOverdue(task)) overdue += 1;
    if (isTaskDueToday(task)) dueToday += 1;

    if (byPriority[task.priority] !== undefined) {
      byPriority[task.priority] += 1;
    }

    const cat = task.category || 'General';
    if (!categoryMap[cat]) {
      categoryMap[cat] = { name: cat, total: 0, completed: 0 };
    }
    categoryMap[cat].total += 1;
    if (task.status === 'Completed') categoryMap[cat].completed += 1;
  }

  const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  const byCategory = Object.values(categoryMap).sort((a, b) => b.total - a.total);

  const recentTasks = [...tasks]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const upcomingTasks = tasks
    .filter((task) => task.status !== 'Completed')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);

  return {
    total,
    pending,
    inProgress,
    completed,
    overdue,
    dueToday,
    completionPercentage,
    byPriority,
    byCategory,
    recentTasks,
    upcomingTasks,
  };
};

module.exports = {
  getStartOfTodayUTC,
  getEndOfTodayUTC,
  isTaskOverdue,
  isTaskDueToday,
  escapeRegex,
  PRIORITY_WEIGHT,
  computeDashboardStats,
};
