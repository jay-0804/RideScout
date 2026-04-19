// src/components/Filters/FiltersPanel.jsx
import React from 'react';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import { RIDE_TYPES } from '../../data/rides';

const TYPE_OPTIONS = [
  { value: RIDE_TYPES.BIKE, label: '🏍️ Bike' },
  { value: RIDE_TYPES.AUTO, label: '🛺 Auto' },
  { value: RIDE_TYPES.MINI, label: '🚗 Mini' },
  { value: RIDE_TYPES.SEDAN, label: '🚙 Sedan' },
  { value: RIDE_TYPES.PREMIUM, label: '🏎️ Premium' },
];

export default function FiltersPanel({ filters, updateFilter, resetFilters, resultCount }) {
  const toggleType = (type) => {
    const types = filters.types.includes(type)
      ? filters.types.filter(t => t !== type)
      : [...filters.types, type];
    updateFilter('types', types);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={15} className="text-brand-400" />
          <span className="font-display font-semibold text-white text-sm">Filters</span>
        </div>
        <button onClick={resetFilters}
          className="flex items-center gap-1 text-white/30 hover:text-white/60 font-body text-xs transition-colors">
          <RotateCcw size={11} />
          Reset
        </button>
      </div>

      <div className="text-white/40 font-body text-xs">
        Showing <span className="text-white font-semibold">{resultCount}</span> rides
      </div>

      {/* Max price — ceiling 600 to cover premium+surge */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <label className="text-white/50 font-body text-xs uppercase tracking-wider">Max Price</label>
          <span className="font-mono text-brand-400 text-sm font-medium">
            {filters.maxPrice >= 600 ? 'Any' : `₹${filters.maxPrice}`}
          </span>
        </div>
        <input
          type="range" min={50} max={600} step={10}
          value={filters.maxPrice}
          onChange={e => updateFilter('maxPrice', Number(e.target.value))}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-white/20 font-mono mt-1">
          <span>₹50</span><span>Any</span>
        </div>
      </div>

      {/* Max ETA */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <label className="text-white/50 font-body text-xs uppercase tracking-wider">Max ETA</label>
          <span className="font-mono text-brand-400 text-sm font-medium">
            {filters.maxETA >= 25 ? 'Any' : `${filters.maxETA} min`}
          </span>
        </div>
        <input
          type="range" min={2} max={25} step={1}
          value={filters.maxETA}
          onChange={e => updateFilter('maxETA', Number(e.target.value))}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-white/20 font-mono mt-1">
          <span>2m</span><span>Any</span>
        </div>
      </div>

      {/* Min Comfort — capped at 4.5 max so premium rides always qualify */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <label className="text-white/50 font-body text-xs uppercase tracking-wider">Min Comfort</label>
          <span className="font-mono text-brand-400 text-sm font-medium">
            {filters.minComfort === 0 ? 'Any' : `${filters.minComfort}★`}
          </span>
        </div>
        <input
          type="range" min={0} max={4.5} step={0.5}
          value={filters.minComfort}
          onChange={e => updateFilter('minComfort', Number(e.target.value))}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-white/20 font-mono mt-1">
          <span>Any</span><span>4.5★</span>
        </div>
      </div>

      {/* Ride types */}
      <div>
        <label className="text-white/50 font-body text-xs uppercase tracking-wider mb-3 block">Ride Types</label>
        <div className="space-y-1.5">
          {TYPE_OPTIONS.map(opt => (
            <button key={opt.value}
              onClick={() => toggleType(opt.value)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl font-body text-sm transition-all ${
                filters.types.includes(opt.value)
                  ? 'bg-brand-600/20 text-white border border-brand-500/30'
                  : 'text-white/50 hover:text-white hover:bg-white/5 border border-transparent'
              }`}>
              <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                filters.types.includes(opt.value) ? 'bg-brand-600 border-brand-600' : 'border-white/20'
              }`}>
                {filters.types.includes(opt.value) && <span className="text-[8px] text-white">✓</span>}
              </div>
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
