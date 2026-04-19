// src/components/LoadingScreen.jsx
import React from 'react';

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-surface-950 flex items-center justify-center z-50">
      <div className="text-center">
        <div className="relative w-16 h-16 mx-auto mb-6">
          <div className="absolute inset-0 rounded-full border-2 border-brand-500/20" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-brand-500 animate-spin" />
          <div className="absolute inset-3 rounded-full bg-brand-600/20 flex items-center justify-center">
            <span className="text-xl">🚗</span>
          </div>
        </div>
        <p className="text-white/40 font-body text-sm tracking-widest uppercase">Loading</p>
      </div>
    </div>
  );
}
