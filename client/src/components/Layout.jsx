import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = (role) => {
  const base = [{ to: '/dashboard', label: 'Dashboard' }];
  if (role === 'beneficiary') return [...base, { to: '/dashboard/upload', label: 'Upload Proof' }, { to: '/dashboard/submissions', label: 'My Submissions' }];
  if (role === 'officer') return [...base, { to: '/dashboard/submissions', label: 'Submissions' }, { to: '/dashboard/analytics', label: 'Analytics' }];
  if (role === 'admin') return [...base, { to: '/dashboard/users', label: 'Users' }, { to: '/dashboard/loans', label: 'Loans' }, { to: '/dashboard/submissions', label: 'Submissions' }, { to: '/dashboard/stats', label: 'Statistics' }];
  return base;
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const items = navItems(user?.role);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-gov-blue text-white transform transition-transform lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="p-4 border-b border-blue-700">
            <h1 className="font-bold text-lg">MoSJE</h1>
            <p className="text-blue-200 text-xs">Loan Utilization Tracking</p>
          </div>
          <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/dashboard'}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-md text-sm font-medium ${isActive ? 'bg-blue-700 text-white' : 'text-blue-100 hover:bg-blue-700/70'}`
                }
                onClick={() => setSidebarOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <button
            type="button"
            className="lg:hidden p-2 rounded-md text-slate-600 hover:bg-slate-100"
            onClick={() => setSidebarOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <span className="text-slate-600 text-sm">
              {user?.name} <span className="text-slate-400">({user?.role})</span>
            </span>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 text-sm font-medium text-gov-blue hover:bg-slate-100 rounded-md"
            >
              Logout
            </button>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden
        />
      )}
    </div>
  );
}
