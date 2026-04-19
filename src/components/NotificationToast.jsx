// src/components/NotificationToast.jsx
import React from 'react';
import { useApp } from '../context/AppContext';

export default function NotificationToast() {
  const { notifications } = useApp();

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      {notifications.map(n => (
        <div
          key={n.id}
          className="glass rounded-2xl px-4 py-3 flex items-center gap-3 shadow-card-dark animate-slide-up min-w-[280px] pointer-events-auto"
          style={{ background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(255,255,255,0.1)' }}
        >
          <span className="text-lg">{n.icon || '📢'}</span>
          <div>
            {n.title && <p className="text-white font-display text-sm font-semibold">{n.title}</p>}
            <p className="text-white/70 font-body text-sm">{n.message}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
