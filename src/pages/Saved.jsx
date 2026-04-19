// src/pages/Saved.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, Trash2, ArrowRight, MapPin, Plus } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import MobileNav from '../components/MobileNav';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { getSavedRoutes, deleteRoute } from '../services/firestore';

export default function Saved() {
  const { user } = useAuth();
  const { addNotification } = useApp();
  const navigate = useNavigate();
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getSavedRoutes(user.uid)
      .then(setRoutes)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  const handleDelete = async (routeId) => {
    await deleteRoute(user.uid, routeId);
    setRoutes(prev => prev.filter(r => r.id !== routeId));
    addNotification({ icon: '🗑️', message: 'Route deleted.' });
  };

  const handleNavigate = (route) => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-surface-950 text-white">
      <div className="hidden md:block"><Sidebar /></div>
      <MobileNav />
      <div className="md:ml-64 pb-20 md:pb-0">
        <div className="max-w-3xl mx-auto px-4 md:px-6 py-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-display font-bold text-2xl text-white flex items-center gap-2">
                <Bookmark size={20} className="text-brand-400" />
                Saved Routes
              </h1>
              <p className="text-white/40 font-body text-sm mt-1">{routes.length} saved route{routes.length !== 1 ? 's' : ''}</p>
            </div>
            <button onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-display font-semibold text-sm transition-all shadow-glow">
              <Plus size={14} />
              Add Route
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="h-24 rounded-3xl bg-white/3 border border-white/8 animate-pulse" />
              ))}
            </div>
          ) : routes.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">🗺️</div>
              <h3 className="font-display font-bold text-white text-lg mb-2">No saved routes yet</h3>
              <p className="text-white/40 font-body text-sm mb-6">Save your frequent routes from the dashboard for quick access.</p>
              <button onClick={() => navigate('/dashboard')}
                className="btn-primary inline-flex items-center gap-2">
                Go to Dashboard
                <ArrowRight size={14} />
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {routes.map(route => (
                <div key={route.id}
                  className="glass rounded-3xl p-5 border border-white/8 hover:border-white/16 transition-all group">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-emerald-400" />
                          <span className="text-white font-display font-semibold">{route.from}</span>
                        </div>
                        <ArrowRight size={12} className="text-white/30" />
                        <div className="flex items-center gap-2">
                          <MapPin size={12} className="text-rose-400" />
                          <span className="text-white font-display font-semibold">{route.to}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-white/40 font-body text-xs">
                        <span>📍 {route.distance} km</span>
                        {route.createdAt?.seconds && (
                          <span>🕒 {new Date(route.createdAt.seconds * 1000).toLocaleDateString('en-IN')}</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleNavigate(route)}
                        className="p-2 rounded-xl bg-brand-600/20 hover:bg-brand-600/40 text-brand-400 transition-all"
                        title="Compare now">
                        <ArrowRight size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(route.id)}
                        className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-all"
                        title="Delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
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
