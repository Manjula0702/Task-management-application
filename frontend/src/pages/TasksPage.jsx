import { useMemo, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import {
  LayoutGrid,
  List,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { useTasks } from '../hooks/useTasks';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../hooks/useToast';
import { getErrorMessage } from '../services/api';
import TaskCard from '../components/TaskCard';
import TaskTable from '../components/TaskTable';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import { TASK_PRIORITIES, isTaskOverdue } from '../utils/formatters';

const PRIORITY_WEIGHT = { High: 3, Medium: 2, Low: 1 };

const TasksPage = () => {
  const { allTasks, stats, loadingTasks, updateTask } = useTasks();
  const { toast } = useToast();
  const { openCreateModal, openEditModal, requestDeleteTask } = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('dueDate_asc');
  const [updatingId, setUpdatingId] = useState(null);

  const debouncedSearch = useDebounce(searchQuery, 200);

  const activeStatusParam = searchParams.get('status') || '';
  const activeOverdueParam = searchParams.get('overdue') === 'true';

  const activeTab = activeOverdueParam
    ? 'Overdue'
    : activeStatusParam || 'All';

  const setActiveTab = (tab) => {
    const next = new URLSearchParams(searchParams);
    next.delete('status');
    next.delete('overdue');

    if (tab === 'Overdue') {
      next.set('overdue', 'true');
    } else if (tab !== 'All') {
      next.set('status', tab);
    }
    setSearchParams(next, { replace: true });
  };

  const categories = useMemo(() => {
    const set = new Set(allTasks.map((t) => t.category || 'General'));
    return ['All', ...Array.from(set).sort()];
  }, [allTasks]);

  const filteredTasks = useMemo(() => {
    let list = [...allTasks];

    if (activeOverdueParam) {
      list = list.filter((t) => isTaskOverdue(t));
    } else if (activeStatusParam) {
      list = list.filter((t) => t.status === activeStatusParam);
    }

    if (priorityFilter !== 'All') {
      list = list.filter((t) => t.priority === priorityFilter);
    }

    if (categoryFilter !== 'All') {
      list = list.filter((t) => (t.category || 'General') === categoryFilter);
    }

    if (debouncedSearch.trim()) {
      const q = debouncedSearch.trim().toLowerCase();
      list = list.filter((t) => t.title.toLowerCase().includes(q));
    }

    list.sort((a, b) => {
      switch (sortBy) {
        case 'dueDate_asc':
          return new Date(a.dueDate) - new Date(b.dueDate);
        case 'dueDate_desc':
          return new Date(b.dueDate) - new Date(a.dueDate);
        case 'createdAt_desc':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'priority_desc': {
          const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
          return diff !== 0 ? diff : new Date(a.dueDate) - new Date(b.dueDate);
        }
        default:
          return new Date(a.dueDate) - new Date(b.dueDate);
      }
    });

    return list;
  }, [
    allTasks,
    activeOverdueParam,
    activeStatusParam,
    priorityFilter,
    categoryFilter,
    debouncedSearch,
    sortBy,
  ]);

  const hasActiveFilters =
    activeTab !== 'All' ||
    priorityFilter !== 'All' ||
    categoryFilter !== 'All' ||
    searchQuery.trim() !== '' ||
    sortBy !== 'dueDate_asc';

  const clearFilters = () => {
    setSearchQuery('');
    setPriorityFilter('All');
    setCategoryFilter('All');
    setSortBy('dueDate_asc');
    setSearchParams({}, { replace: true });
  };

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

  const statusTabs = [
    { key: 'All', label: 'All', count: stats.total || 0 },
    { key: 'Pending', label: 'Pending', count: stats.pending || 0 },
    { key: 'In Progress', label: 'In Progress', count: stats.inProgress || 0 },
    { key: 'Completed', label: 'Completed', count: stats.completed || 0 },
    { key: 'Overdue', label: 'Overdue', count: stats.overdue || 0, alert: (stats.overdue || 0) > 0 },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            {activeOverdueParam
              ? 'Overdue Tasks'
              : activeStatusParam
              ? `${activeStatusParam} Tasks`
              : 'All Tasks'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Showing {filteredTasks.length} of {allTasks.length} total tasks
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* View Toggle */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'grid'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              aria-label="Card grid view"
              title="Card Grid View"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'table'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              aria-label="Table list view"
              title="Table View"
            >
              <List className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Table</span>
            </button>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 hover:from-indigo-700 hover:to-violet-700 transition-all"
          >
            <Plus className="h-4 w-4" />
            Add Task
          </button>
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {statusTabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                isActive
                  ? tab.key === 'Overdue'
                    ? 'border-rose-600 bg-rose-600 text-white shadow-sm shadow-rose-500/20'
                    : 'border-indigo-600 bg-indigo-600 text-white shadow-sm shadow-indigo-500/20'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : tab.alert
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search input */}
          <div className="md:col-span-5 relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks by title..."
              aria-label="Search tasks by title"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
            />
          </div>

          {/* Priority filter */}
          <div className="md:col-span-2">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              aria-label="Filter by priority"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="All">All Priorities</option>
              {TASK_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </div>

          {/* Category filter */}
          <div className="md:col-span-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          {/* Sort dropdown */}
          <div className="md:col-span-3 flex items-center gap-2">
            <div className="relative flex-1">
              <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort tasks"
                className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="dueDate_asc">Due Date: Soonest</option>
                <option value="dueDate_desc">Due Date: Latest</option>
                <option value="createdAt_desc">Newest Created</option>
                <option value="priority_desc">Priority: High → Low</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="shrink-0 rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
                title="Clear all filters"
                aria-label="Clear all filters"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Task Results */}
      {loadingTasks && allTasks.length === 0 ? (
        <LoadingSpinner label="Fetching your tasks..." />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          title={
            allTasks.length === 0
              ? 'Your task list is empty'
              : 'No matching tasks found'
          }
          description={
            allTasks.length === 0
              ? 'Create your first task with a due date, priority, and category to get organized.'
              : 'Try adjusting your search query or clearing active filters to see more tasks.'
          }
          actionLabel="+ Create Task"
          onAction={openCreateModal}
          secondaryActionLabel={hasActiveFilters ? 'Clear Filters' : undefined}
          onSecondaryAction={hasActiveFilters ? clearFilters : undefined}
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredTasks.map((task) => (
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
        <TaskTable
          tasks={filteredTasks}
          updatingId={updatingId}
          onEdit={openEditModal}
          onDelete={requestDeleteTask}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
};

export default TasksPage;
