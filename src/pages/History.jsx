// src/pages/History.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { Clock, TrendingUp, DollarSign } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import MobileNav from '../components/MobileNav';
import { useAuth } from '../context/AuthContext';
import { getRideHistory } from '../services/firestore';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-surface-900 border border-white/10 rounded-xl px-3 py-2">
        <p className="text-white font-mono text-sm">₹{payload[0].value}</p>
        <p className="text-white/40 font-body text-xs">{payload[0].payload.name}</p>
      </div>
    );
  }
  return null;
};

export default function History() {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getRideHistory(user.uid)
      .then(setHistory)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  const stats = useMemo(() => {
    if (!history.length) return { total: 0, avg: 0, trips: 0, mostUsed: '—' };
    const total = history.reduce((s, r) => s + (r.price || 0), 0);
    const counts = {};
    history.forEach(r => { counts[r.rideName] = (counts[r.rideName] || 0) + 1; });
    const mostUsed = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
    return { total, avg: Math.round(total / history.length), trips: history.length, mostUsed };
  }, [history]);

  const chartData = useMemo(() =>
    history.slice(0, 10).reverse().map((r, i) => ({
      name: r.rideName,
      price: r.price,
      i,
    })),
    [history]
  );

  return (
    <div className="min-h-screen bg-surface-950 text-white">
      <div className="hidden md:block"><Sidebar /></div>
      <MobileNav />
      <div className="md:ml-64 pb-20 md:pb-0">
        <div className="max-w-3xl mx-auto px-4 md:px-6 py-6">
          <h1 className="font-display font-bold text-2xl text-white flex items-center gap-2 mb-2">
            <Clock size={20} className="text-brand-400" />
            Ride History
          </h1>
          <p className="text-white/40 font-body text-sm mb-8">Your past bookings and spending patterns.</p>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            {[
              { label: 'Total Spent', value: `₹${stats.total}`, icon: '💰', color: 'text-amber-400' },
              { label: 'Avg per Ride', value: `₹${stats.avg}`, icon: '📊', color: 'text-brand-400' },
              { label: 'Total Trips', value: stats.trips, icon: '🚗', color: 'text-cyan-400' },
              { label: 'Fav Ride', value: stats.mostUsed, icon: '⭐', color: 'text-emerald-400' },
            ].map(s => (
              <div key={s.label} className="glass rounded-2xl p-4 border border-white/8">
                <p className="text-white/40 font-body text-xs mb-1">{s.label}</p>
                <p className={`font-display font-bold text-lg ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>

          {/* Chart */}
          {chartData.length > 0 && (
            <div className="glass rounded-3xl p-5 border border-white/8 mb-6">
              <p className="text-white/40 font-body text-xs uppercase tracking-wider mb-4">Last 10 Rides · Spend</p>
              <div className="h-36">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10, fontFamily: 'DM Sans' }} />
                    <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                    <Bar dataKey="price" radius={[6, 6, 0, 0]}>
                      {chartData.map((entry, i) => (
                        <Cell key={i} fill={`rgba(99,102,241,${0.4 + i * 0.06})`} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* List */}
          {loading ? (
            <div className="space-y-3">
              {[1,2,3,4].map(i => <div key={i} className="h-20 rounded-3xl bg-white/3 animate-pulse" />)}
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">🕐</div>
              <p className="font-display font-bold text-white text-lg mb-2">No rides yet</p>
              <p className="text-white/40 font-body text-sm">Your ride history will appear here once you book.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map(ride => (
                <div key={ride.id} className="glass rounded-2xl p-4 border border-white/8 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-lg">
                      {ride.rideName === 'Bike' ? '🏍️' : ride.rideName === 'Auto' ? '🛺' : ride.rideName?.includes('Premium') || ride.rideName === 'Lux' ? '🏎️' : '🚗'}
                    </div>
                    <div>
                      <p className="text-white font-display font-semibold text-sm">{ride.rideName} <span className="text-white/30 font-body font-normal">· {ride.provider}</span></p>
                      <p className="text-white/40 font-body text-xs">
                        {ride.from} → {ride.to}
                        {ride.surgeMult > 1.2 && <span className="text-rose-400 ml-2">⚡ {ride.surgeMult}x surge</span>}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-display font-bold">₹{ride.price}</p>
                    {ride.bookedAt?.seconds && (
                      <p className="text-white/30 font-body text-xs">
                        {new Date(ride.bookedAt.seconds * 1000).toLocaleDateString('en-IN')}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
