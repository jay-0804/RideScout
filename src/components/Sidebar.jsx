// src/components/Sidebar.jsx
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Bookmark, Clock, User, LogOut, Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/saved', icon: Bookmark, label: 'Saved Routes' },
  { to: '/history', icon: Clock, label: 'History' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode, totalSaved } = useApp();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const initials = user?.displayName
    ? user.displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0]?.toUpperCase() || 'U';

  return (
    <aside className="fixed left-0 top-0 h-full w-64 z-40 flex flex-col"
      style={{ background: 'rgba(10,14,28,0.95)', borderRight: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)' }}>
      {/* Logo */}
      <div className="px-6 py-6 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center text-sm shadow-glow">🚗</div>
          <div>
            <p className="font-display font-bold text-white text-sm leading-none">RouteScout</p>
            <p className="font-display text-brand-400 text-xs font-semibold">AI</p>
          </div>
        </div>
      </div>

      {/* Savings badge */}
      {totalSaved > 0 && (
        <div className="mx-4 mt-4 p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
          <div className="flex items-center gap-2">
            <span className="text-emerald-400 text-sm">💰</span>
            <div>
              <p className="text-emerald-400 font-display font-bold text-sm">₹{totalSaved} saved</p>
              <p className="text-white/40 font-body text-xs">using smart decisions</p>
            </div>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl font-body text-sm transition-all duration-150 group ${
                isActive
                  ? 'bg-brand-600/20 text-white border border-brand-500/30'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              }`
            }>
            {({ isActive }) => (
              <>
                <Icon size={16} className={isActive ? 'text-brand-400' : 'text-white/40 group-hover:text-white/60'} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-3 pb-4 space-y-1 border-t border-white/5 pt-3">
        {/* Theme toggle — pill switch style */}
        <button
          onClick={toggleDarkMode}
          className="flex items-center justify-between w-full px-3 py-2.5 rounded-xl font-body text-sm text-white/50 hover:text-white hover:bg-white/5 transition-all"
        >
          <div className="flex items-center gap-3">
            {darkMode
              ? <Moon size={16} className="text-brand-400" />
              : <Sun size={16} className="text-amber-400" />
            }
            <span>{darkMode ? 'Dark Mode' : 'Light Mode'}</span>
          </div>
          {/* Toggle pill */}
          <div
            className="relative w-10 h-5 rounded-full transition-colors duration-300 flex-shrink-0"
            style={{ background: darkMode ? '#6366f1' : 'rgba(255,255,255,0.15)' }}
          >
            <div
              className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-300"
              style={{ left: darkMode ? '22px' : '2px' }}
            />
          </div>
        </button>

        {/* User */}
        <div className="flex items-center gap-3 px-3 py-2.5">
          <div className="w-7 h-7 rounded-lg bg-brand-600/40 border border-brand-500/30 flex items-center justify-center text-xs font-display font-bold text-brand-300">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-display font-semibold truncate">
              {user?.displayName || 'User'}
            </p>
            <p className="text-white/30 text-xs font-body truncate">{user?.email}</p>
          </div>
        </div>

        <button onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-body text-sm text-white/40 hover:text-rose-400 hover:bg-rose-500/10 transition-all w-full">
          <LogOut size={15} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
