import { TrendingUp } from 'lucide-react';

const ProgressOverview = ({ stats }) => {
  const {
    total = 0,
    pending = 0,
    inProgress = 0,
    completed = 0,
    completionPercentage = 0,
    byPriority = { High: 0, Medium: 0, Low: 0 },
  } = stats || {};

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completionPercentage / 100) * circumference;

  const priorityRows = [
    { label: 'High Priority', count: byPriority.High || 0, color: 'bg-rose-500', bg: 'bg-rose-50 text-rose-700' },
    { label: 'Medium Priority', count: byPriority.Medium || 0, color: 'bg-amber-500', bg: 'bg-amber-50 text-amber-700' },
    { label: 'Low Priority', count: byPriority.Low || 0, color: 'bg-emerald-500', bg: 'bg-emerald-50 text-emerald-700' },
  ];

  const statusSegments = [
    { label: 'Completed', count: completed, pct: total ? (completed / total) * 100 : 0, color: 'bg-emerald-500' },
    { label: 'In Progress', count: inProgress, pct: total ? (inProgress / total) * 100 : 0, color: 'bg-indigo-500' },
    { label: 'Pending', count: pending, pct: total ? (pending / total) * 100 : 0, color: 'bg-slate-300' },
  ];

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Task Progress</h2>
          <p className="text-xs text-slate-500 mt-0.5">Completion rate & priority distribution</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <TrendingUp className="h-4.5 w-4.5" />
        </div>
      </div>

      {/* Circular Completion Gauge */}
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="relative h-32 w-32 shrink-0">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 128 128">
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="#eef2ff"
              strokeWidth="12"
            />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="url(#completionGrad)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-700 ease-out"
            />
            <defs>
              <linearGradient id="completionGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#4f46e5" />
                <stop offset="100%" stopColor="#7c3aed" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-slate-900">{completionPercentage}%</span>
            <span className="text-[11px] font-medium text-slate-500">Completed</span>
          </div>
        </div>

        <div className="flex-1 w-full space-y-4">
          {/* Status stacked bar */}
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 mb-1.5">
              <span>Status Breakdown</span>
              <span>
                {completed} / {total} done
              </span>
            </div>
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              {statusSegments.map((seg) => (
                <div
                  key={seg.label}
                  className={`${seg.color} transition-all duration-500`}
                  style={{ width: `${seg.pct}%` }}
                  title={`${seg.label}: ${seg.count}`}
                />
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {statusSegments.map((seg) => (
                <div key={seg.label} className="flex items-center gap-1.5 text-xs text-slate-600">
                  <span className={`h-2 w-2 rounded-full ${seg.color}`} />
                  <span>{seg.label}</span>
                  <span className="font-semibold text-slate-900">{seg.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Priority bars */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            {priorityRows.map((row) => {
              const pct = total > 0 ? Math.round((row.count / total) * 100) : 0;
              return (
                <div key={row.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600">{row.label}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${row.bg}`}>
                      {row.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${row.color} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressOverview;
