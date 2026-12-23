import { useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  FolderKanban,
  ListTodo,
  Loader,
  Plus,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import { useToast } from '../hooks/useToast';
import { getErrorMessage } from '../services/api';
import StatCard from '../components/StatCard';
import ProgressOverview from '../components/ProgressOverview';
import TaskCard from '../components/TaskCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { formatDate, getRelativeDueLabel, isTaskOverdue } from '../utils/formatters';

const DashboardPage = () => {
  const { user } = useAuth();
  const { stats, loadingStats, loadingTasks, updateTask } = useTasks();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { openCreateModal, openEditModal, requestDeleteTask } = useOutletContext();
  const [updatingId, setUpdatingId] = useState(null);

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const handleStatusChange = async (task, nextStatus) => {
    setUpdatingId(task._id);
    try {
      await updateTask(task._id, { status: nextStatus });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update task status.'));
    } finally {
      setUpdatingId(null);
    }
  };

  if (loadingStats && loadingTasks && stats.total === 0) {
    return <LoadingSpinner label="Loading your dashboard..." />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 p-6 sm:p-8 text-white shadow-lg shadow-indigo-500/15">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute bottom-0 right-1/4 h-40 w-40 rounded-full bg-violet-400/20 blur-2xl" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-100">
              {todayLabel}
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight">
              Welcome back, {user?.name?.split(' ')[0] || 'there'}!
            </h2>
            <p className="mt-1.5 text-sm text-indigo-100/90 max-w-xl">
              {stats.total === 0
                ? 'Your workspace is ready. Create your first task to start tracking progress.'
                : `You've completed ${stats.completionPercentage}% of your tasks. ${
                    stats.dueToday > 0
                      ? `${stats.dueToday} task${stats.dueToday === 1 ? ' is' : 's are'} due today.`
                      : 'Keep up the great momentum!'
                  }`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-sm hover:bg-indigo-50 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Create Task
            </button>
            <Link
              to="/tasks"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 hover:bg-white/25 transition-colors"
            >
              View All Tasks
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Overdue Alert Banner */}
      {stats.overdue > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 px-5 py-3.5 text-rose-800">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">
                You have {stats.overdue} overdue task
                {stats.overdue === 1 ? '' : 's'}
              </p>
              <p className="text-xs text-rose-700/85">
                Review and update their due dates or mark them complete to stay on track.
              </p>
            </div>
          </div>
          <Link
            to="/tasks?overdue=true"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700 transition-colors shrink-0"
          >
            View Overdue
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Summary Stat Cards */}
      <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard
          title="Total Tasks"
          value={stats.total}
          subtitle="All tasks in workspace"
          icon={ListTodo}
          color="indigo"
          onClick={() => navigate('/tasks')}
        />
        <StatCard
          title="Pending"
          value={stats.pending}
          subtitle="Waiting to start"
          icon={Clock}
          color="slate"
          onClick={() => navigate('/tasks?status=Pending')}
        />
        <StatCard
          title="In Progress"
          value={stats.inProgress}
          subtitle="Currently active"
          icon={Loader}
          color="violet"
          onClick={() => navigate('/tasks?status=In%20Progress')}
        />
        <StatCard
          title="Completed"
          value={stats.completed}
          subtitle={`${stats.completionPercentage}% completion rate`}
          icon={CheckCircle2}
          color="emerald"
          onClick={() => navigate('/tasks?status=Completed')}
        />
        <StatCard
          title="Overdue"
          value={stats.overdue}
          subtitle={stats.overdue > 0 ? 'Needs immediate attention' : 'All caught up!'}
          icon={AlertCircle}
          color={stats.overdue > 0 ? 'rose' : 'emerald'}
          onClick={() => navigate('/tasks?overdue=true')}
        />
      </section>

      {/* Progress Overview + Upcoming Deadlines */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <ProgressOverview stats={stats} />
        </div>

        {/* Upcoming Deadlines */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Upcoming Deadlines
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Next tasks due soon
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <CalendarClock className="h-4.5 w-4.5" />
            </div>
          </div>

          {stats.upcomingTasks?.length > 0 ? (
            <ul className="space-y-2.5 flex-1">
              {stats.upcomingTasks.map((task) => {
                const overdue = isTaskOverdue(task);
                return (
                  <li key={task._id}>
                    <button
                      type="button"
                      onClick={() => openEditModal(task)}
                      className={`w-full text-left flex items-center justify-between gap-3 rounded-xl border p-3 transition-all hover:shadow-xs ${
                        overdue
                          ? 'border-rose-200 bg-rose-50/40 hover:border-rose-300'
                          : 'border-slate-100 bg-slate-50/60 hover:border-indigo-200 hover:bg-indigo-50/30'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-slate-900">
                          {task.title}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {formatDate(task.dueDate)} • {task.priority}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          overdue
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-indigo-50 text-indigo-700'
                        }`}
                      >
                        {getRelativeDueLabel(task)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-6">
              <CheckCircle2 className="h-8 w-8 text-emerald-400 mb-2" />
              <p className="text-xs font-medium text-slate-600">
                No upcoming pending deadlines!
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Categories Breakdown (if any) */}
      {stats.byCategory?.length > 0 && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                <FolderKanban className="h-4 w-4" />
              </div>
              <h2 className="text-base font-semibold text-slate-900">
                Tasks by Category
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {stats.byCategory.slice(0, 8).map((cat) => {
              const pct = cat.total > 0 ? Math.round((cat.completed / cat.total) * 100) : 0;
              return (
                <div
                  key={cat.name}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-slate-800">
                      {cat.name}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">
                      {cat.completed}/{cat.total}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Recent Tasks */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recent Tasks</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Your latest added tasks with quick status controls
            </p>
          </div>
          <Link
            to="/tasks"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {stats.recentTasks?.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {stats.recentTasks.slice(0, 6).map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                updatingId={updatingId}
                onEdit={openEditModal}
                onDelete={requestDeleteTask}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No tasks created yet"
            description="Create your first task to start tracking deadlines, priorities, and completion progress."
            actionLabel="+ Create First Task"
            onAction={openCreateModal}
          />
        )}
      </section>
    </div>
  );
};

export default DashboardPage;
