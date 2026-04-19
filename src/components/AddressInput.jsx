// src/components/AddressInput.jsx
import React, { useState, useRef, useEffect } from 'react';
import { MapPin } from 'lucide-react';
import { CITY_SUGGESTIONS } from '../data/rides';

export default function AddressInput({ value, onChange, placeholder, icon, city }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const ref = useRef(null);

  // Sync external value changes (e.g. quick route chips, city change clearing fields)
  useEffect(() => {
    setQuery(value);
  }, [value]);

  // Close on outside click — use capture phase so it runs AFTER button clicks inside
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const cityPlaces = CITY_SUGGESTIONS[city]?.places || [];

  // Show all 8 when empty, filter when typing
  const suggestions = query.trim().length === 0
    ? cityPlaces.slice(0, 8)
    : cityPlaces
        .filter(p => p.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 8);

  const handleSelect = (place) => {
    setQuery(place);
    onChange(place);
    setOpen(false);
  };

  const handleChange = (e) => {
    const v = e.target.value;
    setQuery(v);
    onChange(v);
    setOpen(true);
  };

  const handleFocus = () => {
    if (cityPlaces.length > 0) setOpen(true);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    setQuery('');
    onChange('');
    setOpen(true);
  };

  return (
    <div className="relative flex-1" ref={ref}>
      <div className="flex items-center gap-2 bg-white/5 rounded-2xl px-4 py-3 border border-white/8 focus-within:border-brand-500/40 transition-all">
        {icon}
        <input
          className="flex-1 bg-transparent text-white font-body text-sm placeholder-white/30 focus:outline-none min-w-0"
          placeholder={placeholder}
          value={query}
          onChange={handleChange}
          onFocus={handleFocus}
          autoComplete="off"
          spellCheck={false}
        />
        {query && (
          <button
            onMouseDown={handleClear}
            className="text-white/20 hover:text-white/60 text-xs transition-colors flex-shrink-0 ml-1"
          >✕</button>
        )}
      </div>

      {open && suggestions.length > 0 && (
        <div
          className="absolute left-0 right-0 mt-1.5 rounded-2xl shadow-2xl"
          style={{
            background: 'rgba(10,14,28,0.98)',
            border: '1px solid rgba(99,102,241,0.25)',
            zIndex: 99999,
          }}
        >
          {query.trim().length === 0 && (
            <div className="px-4 pt-2.5 pb-1 border-b border-white/5">
              <span className="text-white/25 font-body text-xs uppercase tracking-wider">
                {CITY_SUGGESTIONS[city]?.label || 'Suggestions'}
              </span>
            </div>
          )}
          {/* First suggestion shown always visible, rest scrollable */}
          <div>
            {suggestions.slice(0, 1).map((place) => (
              <button
                key={place}
                onMouseDown={(e) => { e.preventDefault(); handleSelect(place); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-white/8 transition-colors group"
              >
                <MapPin size={12} className="text-white/25 group-hover:text-brand-400 flex-shrink-0 transition-colors" />
                <span className="text-white/70 font-body text-sm group-hover:text-white transition-colors">{place}</span>
              </button>
            ))}
          </div>
          {suggestions.length > 1 && (
            <div
              className="overflow-y-auto"
              style={{ maxHeight: '168px' }}
            >
              {suggestions.slice(1).map((place) => (
                <button
                  key={place}
                  onMouseDown={(e) => { e.preventDefault(); handleSelect(place); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-white/8 transition-colors group"
                >
                  <MapPin size={12} className="text-white/25 group-hover:text-brand-400 flex-shrink-0 transition-colors" />
                  <span className="text-white/70 font-body text-sm group-hover:text-white transition-colors">{place}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
