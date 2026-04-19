// src/pages/Dashboard.jsx
import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { RefreshCw, ArrowRight, Bookmark, ChevronDown } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import MobileNav from '../components/MobileNav';
import RideCard from '../components/RideCard/RideCard';
import FiltersPanel from '../components/Filters/FiltersPanel';
import InsightsPanel from '../components/Insights/InsightsPanel';
import SimulatedMap from '../components/Map/SimulatedMap';
import AddressInput from '../components/AddressInput';
import BookingModal from '../components/BookingModal';
import { useRides, useFilters } from '../hooks/useRides';
import { POPULAR_ROUTES, VEHICLE_CATEGORIES, CITY_SUGGESTIONS, estimateDistance } from '../data/rides';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { saveRoute, addRideHistory } from '../services/firestore';
import { formatDistanceToNow } from 'date-fns';

const SORT_OPTIONS = [
  { value: 'score', label: '🏆 Best' },
  { value: 'price', label: '💸 Price' },
  { value: 'eta', label: '⚡ Fastest' },
  { value: 'comfort', label: '🛋️ Comfort' },
];

// Dropdown with proper outside-click using onMouseDown
function Dropdown({ trigger, children, open, onOpen, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    // slight delay so the open-click itself doesn't immediately close
    const t = setTimeout(() => document.addEventListener('mousedown', handler), 0);
    return () => { clearTimeout(t); document.removeEventListener('mousedown', handler); };
  }, [open, onClose]);

  return (
    <div className="relative" ref={ref}>
      <div onMouseDown={onOpen}>{trigger}</div>
      {open && children}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { addNotification, activeBooking, startBooking } = useApp();

  const [city, setCity] = useState('bangalore');
  const [from, setFrom] = useState('Koramangala');
  const [to, setTo] = useState('MG Road');
  const [distance, setDistance] = useState(6.2);
  const [showFilters, setShowFilters] = useState(false);
  const [showMap, setShowMap] = useState(true);
  const [sortBy, setSortBy] = useState('score');
  const [vehicleType, setVehicleType] = useState('all');
  const [openDropdown, setOpenDropdown] = useState(null); // 'city' | 'vehicle' | 'sort' | null

  const { rides, isLoading, lastUpdated, priceDirection, refresh } = useRides(distance);
  const { filters, filtered, updateFilter, resetFilters } = useFilters(rides);

  // Re-estimate distance when addresses change
  useEffect(() => {
    if (from && to) setDistance(estimateDistance(from, to));
  }, [from, to]);

  const vehicleFiltered = useMemo(() => {
    if (vehicleType === 'all') return filtered;
    return filtered.filter(r => r.type === vehicleType);
  }, [filtered, vehicleType]);

  const sorted = useMemo(() => {
    const arr = [...vehicleFiltered];
    if (sortBy === 'price') arr.sort((a, b) => a.price - b.price);
    else if (sortBy === 'eta') arr.sort((a, b) => a.eta - b.eta);
    else if (sortBy === 'comfort') arr.sort((a, b) => b.comfortRating - a.comfortRating);
    else arr.sort((a, b) => b.score - a.score);
    return arr;
  }, [vehicleFiltered, sortBy]);

  const cheapestRide = useMemo(() =>
    [...rides].sort((a, b) => a.price - b.price)[0], [rides]);

  const handleRouteSelect = useCallback((route) => {
    setFrom(route.from);
    setTo(route.to);
    setDistance(route.distance);
  }, []);

  const handleBook = useCallback(async (ride, tip) => {
    if (activeBooking) {
      addNotification({ icon: '⏳', title: 'Ride in progress', message: 'Your current ride must complete first' });
      return;
    }
    startBooking({ ride, tip, from, to });
    if (user) {
      await addRideHistory(user.uid, {
        rideName: ride.name, provider: ride.provider,
        price: ride.price, tip, eta: ride.eta,
        from, to, surgeMult: ride.surgeMult,
      }).catch(console.error);
    }
  }, [user, from, to, addNotification, activeBooking, startBooking]);

  const handleSaveRoute = useCallback(async () => {
    if (!user) return;
    try {
      await saveRoute(user.uid, { from, to, distance });
      addNotification({ icon: '🔖', title: 'Route saved!', message: `${from} → ${to}` });
    } catch {
      addNotification({ icon: '❌', title: 'Error', message: 'Could not save route.' });
    }
  }, [user, from, to, distance, addNotification]);

  const handleCityChange = (key) => {
    setCity(key);
    setFrom('');
    setTo('');
    setOpenDropdown(null);
  };

  const cityLabel = CITY_SUGGESTIONS[city]?.label || 'City';
  const vehicleCat = VEHICLE_CATEGORIES.find(v => v.value === vehicleType);
  const sortOpt = SORT_OPTIONS.find(s => s.value === sortBy);

  const dropdownPanelStyle = {
    background: 'rgba(10,14,28,0.99)',
    border: '1px solid rgba(99,102,241,0.2)',
    boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
    zIndex: 9999,
  };

  return (
    <div className="min-h-screen bg-surface-950 text-white flex flex-col">
      {/* Booking Modal — non-dismissable while riding */}
      <BookingModal />

      <div className="hidden md:block"><Sidebar /></div>
      <MobileNav />

      <div className="md:ml-64 pb-20 md:pb-0 flex-1">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">

          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="font-display font-bold text-xl text-white">Compare Rides</h1>
              <p className="text-white/40 font-body text-sm flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
                Updated {lastUpdated ? formatDistanceToNow(lastUpdated, { addSuffix: true }) : 'just now'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {activeBooking && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-brand-600/20 border border-brand-500/30 text-brand-400 font-body text-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
                  Ride active
                </div>
              )}
              <button onClick={refresh}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white font-body text-sm transition-all border border-white/8">
                <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>
          </div>

          {/* Search panel */}
          <div className="glass rounded-3xl p-4 mb-4 border border-white/8" style={{ position: 'relative', zIndex: 500 }}>
            {/* City selector row */}
            <div className="flex items-center justify-between mb-3">
              <span className="text-white/30 font-body text-xs uppercase tracking-wider">City</span>
              <Dropdown
                open={openDropdown === 'city'}
                onOpen={() => setOpenDropdown(openDropdown === 'city' ? null : 'city')}
                onClose={() => setOpenDropdown(null)}
                trigger={
                  <button className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 font-body text-sm transition-all border border-white/8">
                    🏙️ {cityLabel}
                    <ChevronDown size={12} className={`transition-transform duration-200 ${openDropdown === 'city' ? 'rotate-180' : ''}`} />
                  </button>
                }
              >
                <div className="absolute right-0 top-full mt-1.5 w-52 rounded-2xl overflow-hidden" style={dropdownPanelStyle}>
                  <div className="px-4 pt-3 pb-1.5">
                    <span className="text-white/30 text-xs font-body uppercase tracking-wider">Select city</span>
                  </div>
                  {Object.entries(CITY_SUGGESTIONS).map(([key, val]) => (
                    <button
                      key={key}
                      onMouseDown={() => handleCityChange(key)}
                      className={`w-full text-left px-4 py-2.5 font-body text-sm transition-colors hover:bg-white/8 flex items-center gap-2 ${
                        city === key ? 'text-brand-400 bg-brand-600/10' : 'text-white/70'
                      }`}
                    >
                      {city === key && <span className="text-brand-400 text-xs">✓</span>}
                      {val.label}
                    </button>
                  ))}
                </div>
              </Dropdown>
            </div>

            {/* From / To inputs */}
            <div className="flex flex-col md:flex-row gap-3">
              <AddressInput
                value={from}
                onChange={setFrom}
                placeholder={`From — ${cityLabel}`}
                icon={<div className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />}
                city={city}
              />
              <div className="hidden md:flex items-center text-white/20">
                <ArrowRight size={16} />
              </div>
              <AddressInput
                value={to}
                onChange={setTo}
                placeholder={`To — ${cityLabel}`}
                icon={<div className="w-2 h-2 rounded-full bg-rose-400 flex-shrink-0" />}
                city={city}
              />
              <div className="flex gap-2">
                <button onClick={handleSaveRoute}
                  className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white border border-white/8 transition-all text-sm font-body">
                  <Bookmark size={14} />
                  <span className="hidden md:inline">Save</span>
                </button>
                <button onClick={() => setShowMap(v => !v)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-2xl border transition-all text-sm font-body ${
                    showMap
                      ? 'bg-brand-600/20 text-brand-400 border-brand-500/30'
                      : 'bg-white/5 hover:bg-white/10 text-white/60 hover:text-white border-white/8'
                  }`}>
                  🗺️ <span className="hidden md:inline">Map</span>
                </button>
              </div>
            </div>

            {/* Quick routes for current city */}
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="text-white/20 font-body text-xs self-center">Popular:</span>
              {(POPULAR_ROUTES[city] || []).slice(0, 5).map(r => (
                <button key={r.from + r.to}
                  onMouseDown={() => handleRouteSelect(r)}
                  className={`text-xs font-body px-3 py-1.5 rounded-xl transition-all border ${
                    from === r.from && to === r.to
                      ? 'bg-brand-600/20 text-brand-400 border-brand-500/30'
                      : 'bg-white/3 text-white/40 hover:text-white/70 border-white/8'
                  }`}>
                  {r.from} → {r.to}
                </button>
              ))}
            </div>
          </div>

          {/* Map */}
          {showMap && (
            <div className="mb-4">
              <SimulatedMap from={from} to={to} rides={rides} />
            </div>
          )}

          {/* Controls bar */}
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            {/* Vehicle type dropdown */}
            <Dropdown
              open={openDropdown === 'vehicle'}
              onOpen={() => setOpenDropdown(openDropdown === 'vehicle' ? null : 'vehicle')}
              onClose={() => setOpenDropdown(null)}
              trigger={
                <button className="flex items-center gap-2 px-3 py-2 rounded-xl font-body text-sm border bg-white/5 text-white/70 hover:text-white border-white/8 hover:bg-white/10 transition-all">
                  <span>{vehicleCat?.icon}</span>
                  <span>{vehicleCat?.label}</span>
                  <ChevronDown size={12} className={`transition-transform duration-200 ${openDropdown === 'vehicle' ? 'rotate-180' : ''}`} />
                </button>
              }
            >
              <div className="absolute left-0 top-full mt-1.5 w-48 rounded-2xl overflow-hidden" style={dropdownPanelStyle}>
                {VEHICLE_CATEGORIES.map(v => (
                  <button key={v.value}
                    onMouseDown={() => { setVehicleType(v.value); setOpenDropdown(null); }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 font-body text-sm transition-colors hover:bg-white/8 ${
                      vehicleType === v.value ? 'text-brand-400 bg-brand-600/10' : 'text-white/70'
                    }`}>
                    <span>{v.icon}</span>
                    {v.label}
                    {vehicleType === v.value && <span className="ml-auto text-brand-400 text-xs">✓</span>}
                  </button>
                ))}
              </div>
            </Dropdown>

            <div className="flex items-center gap-2 ml-auto">
              {/* Sort dropdown */}
              <Dropdown
                open={openDropdown === 'sort'}
                onOpen={() => setOpenDropdown(openDropdown === 'sort' ? null : 'sort')}
                onClose={() => setOpenDropdown(null)}
                trigger={
                  <button className="flex items-center gap-2 px-3 py-2 rounded-xl font-body text-sm border bg-white/5 text-white/70 hover:text-white border-white/8 hover:bg-white/10 transition-all">
                    {sortOpt?.label}
                    <ChevronDown size={12} className={`transition-transform duration-200 ${openDropdown === 'sort' ? 'rotate-180' : ''}`} />
                  </button>
                }
              >
                <div className="absolute right-0 top-full mt-1.5 w-44 rounded-2xl overflow-hidden" style={dropdownPanelStyle}>
                  {SORT_OPTIONS.map(s => (
                    <button key={s.value}
                      onMouseDown={() => { setSortBy(s.value); setOpenDropdown(null); }}
                      className={`w-full text-left px-4 py-2.5 font-body text-sm transition-colors hover:bg-white/8 flex items-center justify-between ${
                        sortBy === s.value ? 'text-brand-400 bg-brand-600/10' : 'text-white/70'
                      }`}>
                      {s.label}
                      {sortBy === s.value && <span className="text-brand-400 text-xs">✓</span>}
                    </button>
                  ))}
                </div>
              </Dropdown>

              <button onClick={() => setShowFilters(v => !v)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl font-body text-sm transition-all border ${
                  showFilters ? 'bg-brand-600/20 text-brand-400 border-brand-500/30' : 'bg-white/3 text-white/40 hover:text-white/60 border-white/8'
                }`}>
                🎚️ Filters
              </button>
            </div>
          </div>

          {/* 3-column layout */}
          <div className="flex gap-4">
            {showFilters && (
              <div className="hidden md:block w-52 flex-shrink-0">
                <div className="glass rounded-3xl p-5 border border-white/8 sticky top-6">
                  <FiltersPanel filters={filters} updateFilter={updateFilter} resetFilters={resetFilters} resultCount={sorted.length} />
                </div>
              </div>
            )}

            <div className="flex-1 space-y-3">
              {/* Active ride banner */}
              {activeBooking && (
                <div className="flex items-center gap-3 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25">
                  <span className="text-xl">🚗</span>
                  <div className="flex-1">
                    <p className="text-amber-300 font-display font-semibold text-sm">Ride in progress — booking locked</p>
                    <p className="text-white/40 font-body text-xs mt-0.5">
                      {activeBooking.ride.name} · {activeBooking.ride.provider} · ₹{activeBooking.ride.price} · {activeBooking.from} → {activeBooking.to}
                    </p>
                  </div>
                  <span className="text-white/25 font-body text-xs hidden md:block">Complete ride to book again</span>
                </div>
              )}

              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-28 rounded-3xl bg-white/3 border border-white/8 animate-pulse" />
                ))
              ) : sorted.length === 0 ? (
                <div className="text-center py-16 text-white/30">
                  <p className="text-4xl mb-3">🔍</p>
                  <p className="font-display font-semibold">No rides match your filters</p>
                  <button onClick={() => { resetFilters(); setVehicleType('all'); }}
                    className="mt-4 text-brand-400 font-body text-sm hover:underline">
                    Reset all filters
                  </button>
                </div>
              ) : (
                sorted.map(ride => (
                  <RideCard
                    key={ride.id}
                    ride={ride}
                    priceDirection={priceDirection}
                    onBook={handleBook}
                    isBookingLocked={!!activeBooking}
                  />
                ))
              )}
            </div>

            <div className="hidden xl:block w-64 flex-shrink-0">
              <div className="glass rounded-3xl p-5 border border-white/8 sticky top-6">
                <InsightsPanel rides={rides} cheapestRide={cheapestRide} />
              </div>
            </div>
          </div>

          {/* Mobile filter sheet */}
          {showFilters && (
            <div className="md:hidden fixed inset-0 z-50 flex items-end">
              <div className="absolute inset-0 bg-black/60" onClick={() => setShowFilters(false)} />
              <div className="relative w-full max-h-[80vh] overflow-y-auto rounded-t-3xl p-6"
                style={{ background: 'rgba(10,14,28,0.98)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <div className="w-8 h-1 rounded-full bg-white/20 mx-auto mb-6" />
                <FiltersPanel
                  filters={filters} updateFilter={updateFilter}
                  resetFilters={() => { resetFilters(); setShowFilters(false); }}
                  resultCount={sorted.length}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-8 border-t border-white/5 py-6 px-6">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-brand-600 flex items-center justify-center text-xs">🚗</div>
              <span className="text-white/40 font-body text-sm">
                RouteScout AI — Compare smarter, ride cheaper
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-white/20 font-body text-xs">
                Live prices update every 4s
              </span>
              <span className="text-white/15 font-body text-xs">·</span>
              <span className="text-white/30 font-body text-xs">
                Created by <span className="text-brand-400 font-semibold">Jay</span> ✦
              </span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
