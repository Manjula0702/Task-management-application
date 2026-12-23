const COLOR_THEMES = {
  indigo: {
    iconWrap: 'bg-indigo-50 text-indigo-600',
    accent: 'hover:border-indigo-200',
    subtitle: 'text-slate-500',
  },
  slate: {
    iconWrap: 'bg-slate-100 text-slate-600',
    accent: 'hover:border-slate-300',
    subtitle: 'text-slate-500',
  },
  violet: {
    iconWrap: 'bg-violet-50 text-violet-600',
    accent: 'hover:border-violet-200',
    subtitle: 'text-slate-500',
  },
  emerald: {
    iconWrap: 'bg-emerald-50 text-emerald-600',
    accent: 'hover:border-emerald-200',
    subtitle: 'text-emerald-600',
  },
  rose: {
    iconWrap: 'bg-rose-50 text-rose-600',
    accent: 'hover:border-rose-200',
    subtitle: 'text-rose-600',
  },
  amber: {
    iconWrap: 'bg-amber-50 text-amber-600',
    accent: 'hover:border-amber-200',
    subtitle: 'text-amber-600',
  },
};

const StatCard = ({ title, value, subtitle, icon: Icon, color = 'indigo', onClick }) => {
  const theme = COLOR_THEMES[color] || COLOR_THEMES.indigo;
  const Component = onClick ? 'button' : 'div';

  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`group text-left w-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${theme.accent}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${theme.iconWrap}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {subtitle && (
        <p className={`mt-3 text-xs font-medium ${theme.subtitle}`}>
          {subtitle}
        </p>
      )}
    </Component>
  );
};

export default StatCard;
