// src/context/AppContext.jsx
import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(true);
  const [totalSaved, setTotalSaved] = useState(0);
  const [rideCount, setRideCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [activeBooking, setActiveBooking] = useState(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      root.classList.remove('light');
      root.style.colorScheme = 'dark';
      document.body.style.background = '#080d1a';
      document.body.style.filter = '';
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
      root.style.colorScheme = 'light';
      document.body.style.background = '#f1f5fb';
      document.body.style.filter = '';
    }
  }, [darkMode]);

  // Inject proper light mode CSS (no invert hack)
  useEffect(() => {
    const id = 'rc-light-mode-style';
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('style');
      el.id = id;
      document.head.appendChild(el);
    }
    el.textContent = darkMode ? '' : `
      html.light body { background: #f1f5fb !important; color: #1e293b !important; filter: none !important; }
      html.light .glass { background: rgba(255,255,255,0.85) !important; border-color: rgba(99,102,241,0.15) !important; backdrop-filter: blur(20px); }
      html.light aside { background: rgba(255,255,255,0.95) !important; border-right-color: rgba(99,102,241,0.12) !important; }
      html.light .text-white { color: #1e293b !important; }
      html.light .text-white\\/80 { color: #334155 !important; }
      html.light .text-white\\/70 { color: #475569 !important; }
      html.light .text-white\\/60 { color: #64748b !important; }
      html.light .text-white\\/50 { color: #64748b !important; }
      html.light .text-white\\/40 { color: #94a3b8 !important; }
      html.light .text-white\\/30 { color: #94a3b8 !important; }
      html.light .text-white\\/25 { color: #94a3b8 !important; }
      html.light .text-white\\/20 { color: #cbd5e1 !important; }
      html.light .text-white\\/15 { color: #cbd5e1 !important; }
      html.light .bg-surface-950 { background: #f1f5fb !important; }
      html.light .bg-white\\/5, html.light .bg-white\\/3 { background: rgba(99,102,241,0.06) !important; }
      html.light .bg-white\\/8 { background: rgba(99,102,241,0.08) !important; }
      html.light .bg-white\\/10 { background: rgba(99,102,241,0.10) !important; }
      html.light .border-white\\/8 { border-color: rgba(99,102,241,0.15) !important; }
      html.light .border-white\\/5 { border-color: rgba(99,102,241,0.10) !important; }
      html.light .border-white\\/20 { border-color: rgba(99,102,241,0.25) !important; }
      html.light .placeholder-white\\/30::placeholder { color: #94a3b8 !important; }
      html.light input.bg-transparent { color: #1e293b !important; }
      html.light input { background: transparent !important; color: #1e293b !important; }
      html.light .bg-brand-600\\/20 { background: rgba(99,102,241,0.12) !important; }
      html.light .bg-brand-600\\/10 { background: rgba(99,102,241,0.08) !important; }
      html.light footer { border-top-color: rgba(99,102,241,0.12) !important; }
      html.light [style*="rgba(10,14,28"] { background: rgba(255,255,255,0.97) !important; color: #1e293b !important; }
      html.light [style*="background: rgba(10,14,28"] { background: rgba(255,255,255,0.97) !important; }
      html.light .shadow-2xl { box-shadow: 0 20px 48px rgba(99,102,241,0.15), 0 4px 16px rgba(0,0,0,0.08) !important; }
      html.light .bg-surface-900\\/80 { background: rgba(255,255,255,0.9) !important; }
      html.light .animate-pulse { background: rgba(99,102,241,0.08) !important; }
      html.light .hover\\:bg-white\\/8:hover { background: rgba(99,102,241,0.08) !important; }
      html.light ::-webkit-scrollbar-thumb { background: rgba(99,102,241,0.25) !important; }
    `;
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => setDarkMode(prev => !prev), []);

  const addSavings = useCallback((amount) => {
    setTotalSaved(prev => prev + amount);
    setRideCount(prev => prev + 1);
  }, []);

  const addNotification = useCallback((msg) => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, ...msg }]);
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 4000);
  }, []);

  const startBooking = useCallback((booking) => setActiveBooking(booking), []);
  const completeBooking = useCallback(() => setActiveBooking(null), []);

  return (
    <AppContext.Provider value={{
      darkMode, toggleDarkMode,
      totalSaved, rideCount, addSavings,
      notifications, addNotification,
      activeBooking, startBooking, completeBooking,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
