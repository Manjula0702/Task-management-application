import { CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import logoUrl from '../assets/logo.svg';

const AuthLayout = ({ children, title, subtitle }) => {
  const highlights = [
    {
      icon: Zap,
      title: 'Real-Time Sync',
      description: 'Instant task updates across tabs and devices powered by Socket.IO.',
    },
    {
      icon: CheckCircle2,
      title: 'Smart Tracking',
      description: 'Monitor pending, in-progress, completed, and overdue tasks effortlessly.',
    },
    {
      icon: ShieldCheck,
      title: 'Private & Secure',
      description: 'Encrypted passwords with bcrypt and user-isolated JWT authentication.',
    },
  ];

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50">
      {/* Left Brand Panel (Desktop) */}
      <div className="hidden lg:flex relative flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 p-12 text-white">
        {/* Decorative background blobs */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-24 h-96 w-96 rounded-full bg-violet-400/20 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-md ring-1 ring-white/25">
            <img src={logoUrl} alt="TaskFlow Logo" className="h-8 w-8 rounded-lg" />
          </div>
          <span className="text-2xl font-bold tracking-tight">TaskFlow</span>
        </div>

        <div className="relative z-10 max-w-md space-y-8">
          <div>
            <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-indigo-100 ring-1 ring-white/20">
              Modern Productivity Workspace
            </span>
            <h2 className="mt-4 text-4xl font-bold leading-tight tracking-tight">
              Organize your work. Deliver with clarity.
            </h2>
            <p className="mt-3 text-base text-indigo-100/90 leading-relaxed">
              Manage priorities, track deadlines, and stay on top of every milestone with a clean, real-time task dashboard.
            </p>
          </div>

          <div className="space-y-4">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-2xl bg-white/10 p-4 backdrop-blur-sm ring-1 ring-white/15"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20">
                    <Icon className="h-4.5 w-4.5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                    <p className="mt-0.5 text-xs text-indigo-100/85 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="relative z-10 text-xs text-indigo-200/80">
          © {new Date().getFullYear()} TaskFlow. Built for focused execution.
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-col items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden items-center justify-center gap-2.5 mb-8">
            <img src={logoUrl} alt="TaskFlow Logo" className="h-9 w-9" />
            <span className="text-2xl font-bold tracking-tight text-slate-900">
              Task<span className="text-indigo-600">Flow</span>
            </span>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-7 sm:p-8 shadow-xl shadow-slate-900/5 animate-fade-in">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
              )}
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
