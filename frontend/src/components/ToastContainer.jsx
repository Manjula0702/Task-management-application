import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from 'lucide-react';
import { useToast } from '../hooks/useToast';

const TOAST_STYLES = {
  success: {
    container: 'bg-white border-emerald-200 text-slate-800',
    iconBg: 'bg-emerald-50 text-emerald-600',
    icon: CheckCircle2,
  },
  error: {
    container: 'bg-white border-rose-200 text-slate-800',
    iconBg: 'bg-rose-50 text-rose-600',
    icon: AlertCircle,
  },
  warning: {
    container: 'bg-white border-amber-200 text-slate-800',
    iconBg: 'bg-amber-50 text-amber-600',
    icon: AlertTriangle,
  },
  info: {
    container: 'bg-white border-indigo-200 text-slate-800',
    iconBg: 'bg-indigo-50 text-indigo-600',
    icon: Info,
  },
};

const ToastContainer = () => {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-4 right-4 z-[100] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((item) => {
        const style = TOAST_STYLES[item.type] || TOAST_STYLES.info;
        const Icon = style.icon;

        return (
          <div
            key={item.id}
            className={`pointer-events-auto animate-slide-in-right flex items-start gap-3 rounded-xl border p-3.5 shadow-lg shadow-slate-900/5 ${style.container}`}
          >
            <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${style.iconBg}`}>
              <Icon className="h-4.5 w-4.5" />
            </div>
            <div className="flex-1 min-w-0 pt-0.5">
              {item.title && (
                <p className="text-sm font-semibold text-slate-900 leading-tight">
                  {item.title}
                </p>
              )}
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed break-words">
                {item.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => removeToast(item.id)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ToastContainer;
