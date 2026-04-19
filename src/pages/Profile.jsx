// src/pages/Profile.jsx
import React, { useState, useEffect } from 'react';
import { User, Bell, Moon, Sun, Save, LogOut } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import MobileNav from '../components/MobileNav';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { saveUserPreferences, getUserPreferences, updateUserProfile } from '../services/firestore';
import { useNavigate } from 'react-router-dom';

const PREF_RIDE_TYPES = ['Bike', 'Auto', 'Mini', 'Sedan', 'Premium'];
const PREF_PRIORITIES = ['Cheapest', 'Fastest', 'Best Value', 'Most Comfortable'];

export default function Profile() {
  const { user, userProfile, logout, refreshProfile } = useAuth();
  const { darkMode, toggleDarkMode, totalSaved, rideCount, addNotification } = useApp();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [prefs, setPrefs] = useState({ rideTypes: [], priority: 'Best Value', notifications: true });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    getUserPreferences(user.uid).then(p => {
      if (p) setPrefs(prev => ({ ...prev, ...p }));
    }).catch(console.error);
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveUserPreferences(user.uid, prefs);
      await updateUserProfile(user.uid, { displayName });
      await refreshProfile();
      addNotification({ icon: '✅', title: 'Saved!', message: 'Profile updated successfully.' });
    } catch (e) {
      addNotification({ icon: '❌', title: 'Error', message: 'Could not save profile.' });
    } finally {
      setSaving(false);
    }
  };

  const togglePrefType = (type) => {
    setPrefs(p => ({
      ...p,
      rideTypes: p.rideTypes.includes(type)
        ? p.rideTypes.filter(t => t !== type)
        : [...p.rideTypes, type]
    }));
  };

  const initials = displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <div className="min-h-screen bg-surface-950 text-white">
      <div className="hidden md:block"><Sidebar /></div>
      <MobileNav />
      <div className="md:ml-64 pb-20 md:pb-0">
        <div className="max-w-2xl mx-auto px-4 md:px-6 py-6">
          <h1 className="font-display font-bold text-2xl text-white flex items-center gap-2 mb-8">
            <User size={20} className="text-brand-400" />
            Profile & Settings
          </h1>

          {/* Avatar & Stats */}
          <div className="glass rounded-3xl p-6 border border-white/8 mb-4">
            <div className="flex items-start gap-5">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-600 to-violet-600 flex items-center justify-center font-display font-bold text-xl text-white shadow-glow">
                {initials}
              </div>
              <div className="flex-1">
                <h2 className="font-display font-bold text-white text-lg">{user?.displayName || 'Rider'}</h2>
                <p className="text-white/40 font-body text-sm">{user?.email}</p>
                <div className="flex gap-4 mt-3">
                  <div>
                    <p className="text-emerald-400 font-display font-bold text-lg">₹{totalSaved}</p>
                    <p className="text-white/30 font-body text-xs">Total Saved</p>
                  </div>
                  <div>
                    <p className="text-brand-400 font-display font-bold text-lg">{rideCount}</p>
                    <p className="text-white/30 font-body text-xs">Smart Rides</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Edit name */}
          <div className="glass rounded-3xl p-6 border border-white/8 mb-4">
            <h3 className="font-display font-semibold text-white text-sm mb-4 uppercase tracking-wider">Account</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-white/50 font-body text-xs mb-2 uppercase tracking-wider">Display Name</label>
                <input
                  className="input-field"
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-white/50 font-body text-xs mb-2 uppercase tracking-wider">Email</label>
                <input className="input-field opacity-50 cursor-not-allowed" value={user?.email || ''} disabled />
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div className="glass rounded-3xl p-6 border border-white/8 mb-4">
            <h3 className="font-display font-semibold text-white text-sm mb-4 uppercase tracking-wider">Ride Preferences</h3>

            {/* Priority */}
            <div className="mb-5">
              <label className="block text-white/50 font-body text-xs mb-3 uppercase tracking-wider">My Priority</label>
              <div className="flex flex-wrap gap-2">
                {PREF_PRIORITIES.map(p => (
                  <button key={p} onClick={() => setPrefs(pr => ({ ...pr, priority: p }))}
                    className={`px-3 py-1.5 rounded-xl font-body text-sm transition-all border ${
                      prefs.priority === p
                        ? 'bg-brand-600/20 text-brand-400 border-brand-500/30'
                        : 'bg-white/3 text-white/40 hover:text-white/70 border-white/8'
                    }`}>
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Preferred ride types */}
            <div>
              <label className="block text-white/50 font-body text-xs mb-3 uppercase tracking-wider">Preferred Ride Types</label>
              <div className="flex flex-wrap gap-2">
                {PREF_RIDE_TYPES.map(t => (
                  <button key={t} onClick={() => togglePrefType(t)}
                    className={`px-3 py-1.5 rounded-xl font-body text-sm transition-all border ${
                      prefs.rideTypes.includes(t)
                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
                        : 'bg-white/3 text-white/40 hover:text-white/70 border-white/8'
                    }`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* App Settings */}
          <div className="glass rounded-3xl p-6 border border-white/8 mb-6">
            <h3 className="font-display font-semibold text-white text-sm mb-4 uppercase tracking-wider">App Settings</h3>
            <div className="space-y-4">
              {/* Dark mode */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {darkMode ? <Moon size={16} className="text-brand-400" /> : <Sun size={16} className="text-amber-400" />}
                  <div>
                    <p className="text-white font-body text-sm">{darkMode ? 'Dark' : 'Light'} Mode</p>
                    <p className="text-white/30 font-body text-xs">Toggle interface theme</p>
                  </div>
                </div>
                <button onClick={toggleDarkMode}
                  className={`w-11 h-6 rounded-full transition-all duration-300 relative ${darkMode ? 'bg-brand-600' : 'bg-white/20'}`}>
                  <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all duration-300 ${darkMode ? 'left-[22px]' : 'left-0.5'}`} />
                </button>
              </div>

              {/* Notifications */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bell size={16} className="text-amber-400" />
                  <div>
                    <p className="text-white font-body text-sm">Price Alerts</p>
                    <p className="text-white/30 font-body text-xs">Get notified on price drops</p>
                  </div>
                </div>
                <button onClick={() => setPrefs(p => ({ ...p, notifications: !p.notifications }))}
                  className={`w-11 h-6 rounded-full transition-all duration-300 relative ${prefs.notifications ? 'bg-amber-500' : 'bg-white/20'}`}>
                  <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all duration-300 ${prefs.notifications ? 'left-[22px]' : 'left-0.5'}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Save */}
          <div className="flex gap-3">
            <button onClick={handleSave} disabled={saving}
              className="flex-1 btn-primary flex items-center justify-center gap-2 disabled:opacity-60">
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={14} />}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button onClick={() => { logout(); navigate('/'); }}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-display font-semibold text-sm border border-rose-500/20 transition-all">
              <LogOut size={14} />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
