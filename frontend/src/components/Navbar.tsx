import { useAuth } from '../hooks/useAuth';

export default function Navbar() {
  const { user, logout } = useAuth();
  const name = user?.employee?.firstName ?? user?.username;

  return (
    <header className="sticky top-0 z-20 flex min-h-[76px] items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div>
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-indigo-600">
          <img src="/Employee-hub-logo.png" alt="" className="h-5 w-5 object-contain" />
          <span>Employee Hub</span>
        </div>
        <p className="mt-1 text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
          Welcome back, {name}
        </p>
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <span className="hidden rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 sm:inline-flex">
          {user?.role?.name ?? 'No role'}
        </span>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-blue-500 text-xs font-semibold text-white sm:hidden">
          {(user?.employee?.firstName?.[0] ?? user?.username?.[0] ?? 'U').toUpperCase()}
        </span>
        <button
          onClick={logout}
          className="app-button-secondary px-3 py-2"
        >
          <span className="hidden sm:inline">Sign out</span>
          <span className="sm:hidden">Exit</span>
        </button>
      </div>
    </header>
  );
}