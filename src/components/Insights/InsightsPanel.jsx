// src/components/Insights/InsightsPanel.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Timer, TrendingUp, Lightbulb, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { INSIGHT_MESSAGES } from '../../data/rides';
import { useWaitTimer } from '../../hooks/useRides';
import { useApp } from '../../context/AppContext';

const ICON_MAP = {
  warning: AlertTriangle,
  info: Info,
  success: CheckCircle,
  tip: Lightbulb,
};

const COLOR_MAP = {
  warning: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  info: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
  success: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  tip: 'text-brand-400 bg-brand-500/10 border-brand-500/20',
};

export default function InsightsPanel({ rides, cheapestRide }) {
  const [activeInsights, setActiveInsights] = useState([]);
  const { addSavings, addNotification } = useApp();

  const handleWaitComplete = useCallback(() => {
    addNotification({ icon: '🎉', title: 'Wait complete!', message: 'Check if prices dropped.' });
  }, [addNotification]);

  const { isWaiting, secondsLeft, startWait, cancelWait } = useWaitTimer(handleWaitComplete);

  // Rotate insights every 8s
  useEffect(() => {
    const pick = () => {
      const shuffled = [...INSIGHT_MESSAGES].sort(() => Math.random() - 0.5);
      setActiveInsights(shuffled.slice(0, 3));
    };
    pick();
    const t = setInterval(pick, 8000);
    return () => clearInterval(t);
  }, []);

  const handleSave = () => {
    const saving = Math.floor(15 + Math.random() * 35);
    addSavings(saving);
    addNotification({ icon: '💰', title: `Saved ₹${saving}!`, message: 'Smart booking decision.' });
  };

  // Stats
  const cheapestPrice = cheapestRide?.price || 0;
  const avgPrice = rides.length ? Math.round(rides.reduce((s, r) => s + r.price, 0) / rides.length) : 0;
  const potentialSaving = Math.max(0, avgPrice - cheapestPrice);
  const surgeCount = rides.filter(r => r.isSurge).length;

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Lightbulb size={15} className="text-brand-400" />
        <span className="font-display font-semibold text-white text-sm">Live Insights</span>
        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-auto" />
      </div>

      {/* Market snapshot */}
      <div className="grid grid-cols-2 gap-2">
        <div className="p-3 rounded-2xl bg-white/3 border border-white/6">
          <p className="text-white/40 font-body text-xs mb-1">Avg Price</p>
          <p className="text-white font-display font-bold text-lg">₹{avgPrice}</p>
        </div>
        <div className="p-3 rounded-2xl bg-white/3 border border-white/6">
          <p className="text-white/40 font-body text-xs mb-1">You Save</p>
          <p className="text-emerald-400 font-display font-bold text-lg">₹{potentialSaving}</p>
        </div>
        <div className="p-3 rounded-2xl bg-white/3 border border-white/6">
          <p className="text-white/40 font-body text-xs mb-1">On Surge</p>
          <p className={`font-display font-bold text-lg ${surgeCount > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
            {surgeCount}/{rides.length}
          </p>
        </div>
        <div className="p-3 rounded-2xl bg-white/3 border border-white/6">
          <p className="text-white/40 font-body text-xs mb-1">Best</p>
          <p className="text-brand-400 font-display font-bold text-lg">₹{cheapestPrice || '—'}</p>
        </div>
      </div>

      {/* Dynamic insights */}
      <div className="space-y-2">
        {activeInsights.map((insight, i) => {
          const IconComp = ICON_MAP[insight.type] || Info;
          return (
            <div key={i} className={`flex items-start gap-2.5 p-3 rounded-2xl border text-sm font-body transition-all animate-slide-up ${COLOR_MAP[insight.type]}`}>
              <span className="text-base mt-0.5">{insight.icon}</span>
              <span className="leading-snug">{insight.text}</span>
            </div>
          );
        })}
      </div>

      {/* Wait & Save */}
      <div className="p-4 rounded-2xl bg-amber-500/8 border border-amber-500/20">
        <div className="flex items-center gap-2 mb-2">
          <Timer size={14} className="text-amber-400" />
          <span className="text-amber-400 font-display font-semibold text-sm">Wait & Save</span>
        </div>
        {isWaiting ? (
          <div className="space-y-3">
            <div className="text-center">
              <p className="text-white font-mono text-2xl font-bold">{formatTime(secondsLeft)}</p>
              <p className="text-white/40 font-body text-xs mt-1">Monitoring prices...</p>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-full transition-all duration-1000"
                style={{ width: `${(1 - secondsLeft / 120) * 100}%` }}
              />
            </div>
            <button onClick={cancelWait}
              className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 font-body text-sm transition-all">
              Cancel
            </button>
          </div>
        ) : (
          <>
            <p className="text-white/50 font-body text-xs mb-3 leading-relaxed">
              Wait 2 minutes while we monitor price drops. Could save ₹{potentialSaving > 0 ? potentialSaving : '10-30'}.
            </p>
            <button onClick={() => startWait(120)}
              className="w-full py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 font-display font-semibold text-sm transition-all border border-amber-500/30">
              ⏱️ Start 2-min Watch
            </button>
          </>
        )}
      </div>

      {/* Gamified tracker */}
      <div className="p-4 rounded-2xl bg-emerald-500/8 border border-emerald-500/20">
        <div className="flex items-center gap-2 mb-3">
          <span>🏆</span>
          <span className="text-emerald-400 font-display font-semibold text-sm">Smart Saver Tracker</span>
        </div>
        <button onClick={handleSave}
          className="w-full py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 font-display font-semibold text-sm transition-all border border-emerald-500/30">
          ✅ Log Smart Booking
        </button>
        <p className="text-white/30 font-body text-xs mt-2 text-center">Tap after choosing the smart option</p>
      </div>
    </div>
  );
}
