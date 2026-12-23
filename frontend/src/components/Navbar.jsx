import { LogOut, Menu, Plus, Wifi, WifiOff } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import { getInitials } from '../utils/formatters';

const Navbar = ({ onMenuClick, onNewTaskClick }) => {
  const { user, logout } = useAuth();
  const { socketConnected } = useTasks();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const statusFilter = searchParams.get('status');
  const overdueFilter = searchParams.get('overdue');

  let pageTitle = 'Dashboard';
  if (location.pathname === '/tasks') {
    if (overdueFilter === 'true') pageTitle = 'Overdue Tasks';
    else if (statusFilter) pageTitle = `${statusFilter} Tasks`;
    else pageTitle = 'All Tasks';
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold text-slate-900">
            {pageTitle}
          </h1>
        </div>

        {/* Real-time status badge */}
        <span
          className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
            socketConnected
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-slate-200 bg-slate-100 text-slate-500'
          }`}
          title={
            socketConnected
              ? 'Real-time updates active via Socket.IO'
              : 'Automatic API refresh active'
          }
        >
          {socketConnected ? (
            <>
              <Wifi className="h-3 w-3" />
              Live
            </>
          ) : (
            <>
              <WifiOff className="h-3 w-3" />
              Synced
            </>
          )}
        </span>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onNewTaskClick}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 hover:from-indigo-700 hover:to-violet-700 active:scale-[0.98] transition-all"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New Task</span>
        </button>

        <div className="hidden md:flex items-center gap-2.5 border-l border-slate-200 pl-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700">
            {getInitials(user?.name)}
          </div>
          <span className="max-w-[120px] truncate text-sm font-medium text-slate-700">
            {user?.name?.split(' ')[0]}
          </span>
          <button
            type="button"
            onClick={logout}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
