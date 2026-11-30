import { NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import type { RoleName } from '../types';

interface NavItem {
  to: string;
  label: string;
  roles: RoleName[];
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', roles: ['Admin', 'HR', 'Employee'] },
  { to: '/employees', label: 'Employees', roles: ['Admin', 'HR', 'Employee'] },
  { to: '/departments', label: 'Departments', roles: ['Admin', 'HR', 'Employee'] },
  { to: '/attendance', label: 'Attendance', roles: ['Admin', 'HR', 'Employee'] },
  { to: '/users', label: 'Users & Roles', roles: ['Admin'] },
];

export default function Sidebar() {
  const { hasRole } = useAuth();

  return (
    <aside className="w-60 shrink-0 bg-slate-900 text-slate-200">
      <div className="px-6 py-5 text-xl font-bold text-white">Employee Hub</div>
      <nav className="flex flex-col gap-1 px-3">
        {NAV_ITEMS.filter((item) => hasRole(...item.roles)).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `rounded-lg px-3 py-2 text-sm font-medium ${
                isActive ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}