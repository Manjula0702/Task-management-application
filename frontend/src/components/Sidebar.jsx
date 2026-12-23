import { Link, useLocation } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  ListTodo,
  Loader,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import { getInitials } from '../utils/formatters';
import logoUrl from '../assets/logo.svg';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const { stats } = useTasks();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const currentStatus = searchParams.get('status');
  const currentOverdue = searchParams.get('overdue');

  const navItems = [
    {
      label: 'Dashboard',
      to: '/dashboard',
      icon: LayoutDashboard,
      active: location.pathname === '/dashboard',
    },
    {
      label: 'All Tasks',
      to: '/tasks',
      icon: ListTodo,
      count: stats?.total || 0,
      active:
        location.pathname === '/tasks' && !currentStatus && !currentOverdue,
    },
    {
      label: 'Pending',
      to: '/tasks?status=Pending',
      icon: Clock,
      count: stats?.pending || 0,
      active: location.pathname === '/tasks' && currentStatus === 'Pending',
    },
    {
      label: 'In Progress',
      to: '/tasks?status=In%20Progress',
      icon: Loader,
      count: stats?.inProgress || 0,
      active:
        location.pathname === '/tasks' && currentStatus === 'In Progress',
    },
    {
      label: 'Completed',
      to: '/tasks?status=Completed',
      icon: CheckCircle2,
      count: stats?.completed || 0,
      active: location.pathname === '/tasks' && currentStatus === 'Completed',
    },
    {
      label: 'Overdue',
      to: '/tasks?overdue=true',
      icon: AlertCircle,
      count: stats?.overdue || 0,
      alert: (stats?.overdue || 0) > 0,
      active: location.pathname === '/tasks' && currentOverdue === 'true',
    },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200/80">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-100">
        <Link to="/dashboard" className="flex items-center gap-2.5" onClick={onClose}>
          <img src={logoUrl} alt="TaskFlow Logo" className="h-9 w-9" />
          <div className="flex flex-col">
            <span className="text-base font-bold tracking-tight text-slate-900 leading-none">
              Task<span className="text-indigo-600">Flow</span>
            </span>
            <span className="text-[10px] font-medium text-slate-400 tracking-wide mt-0.5">
              WORKSPACE
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Menu
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              to={item.to}
              onClick={onClose}
              className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                item.active
                  ? 'bg-indigo-50 text-indigo-700 shadow-xs shadow-indigo-100/60'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-4.5 w-4.5 transition-colors ${
                    item.active
                      ? 'text-indigo-600'
                      : item.alert
                      ? 'text-rose-500'
                      : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                />
                <span>{item.label}</span>
              </span>
              {item.count !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    item.alert
                      ? 'bg-rose-100 text-rose-700'
                      : item.active
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </Link>
          );
        })}

        {/* Mini progress card */}
        <div className="mt-6 mx-1 rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 to-violet-50/80 p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
            <span>Overall Progress</span>
            <span className="text-indigo-600">
              {stats?.completionPercentage || 0}%
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/90">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-500"
              style={{ width: `${stats?.completionPercentage || 0}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            {stats?.completed || 0} of {stats?.total || 0} tasks completed
          </p>
        </div>
      </nav>

      {/* User Footer */}
      <div className="border-t border-slate-100 p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-xs font-bold text-white shadow-xs">
            {getInitials(user?.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">
              {user?.name || 'User'}
            </p>
            <p className="truncate text-xs text-slate-500">
              {user?.email || ''}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile drawer overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
