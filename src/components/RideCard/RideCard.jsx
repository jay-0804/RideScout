// src/components/RideCard/RideCard.jsx
import React, { useState, useRef, useEffect } from 'react';
import { TrendingUp, TrendingDown, Minus, Star, Users, Zap, Clock, Wind } from 'lucide-react';
import PriceChart from '../Charts/PriceChart';

const TAG_CONFIG = {
  'cheapest': { label: '💸 Cheapest', classes: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25' },
  'fastest': { label: '⚡ Fastest', classes: 'bg-amber-500/15 text-amber-400 border-amber-500/25' },
  'best-value': { label: '🏆 Best Value', classes: 'bg-brand-500/15 text-brand-400 border-brand-500/25' },
};

export default function RideCard({ ride, priceDirection, onBook, tip = 0, isBookingLocked = false }) {
  const [expanded, setExpanded] = useState(false);
  const [localTip, setLocalTip] = useState(tip);
  const [isFlashing, setIsFlashing] = useState(false);
  const prevPriceRef = useRef(ride.price);

  useEffect(() => {
    if (ride.price !== prevPriceRef.current) {
      setIsFlashing(true);
      const t = setTimeout(() => setIsFlashing(false), 600);
      prevPriceRef.current = ride.price;
      return () => clearTimeout(t);
    }
  }, [ride.price]);

  const totalPrice = ride.price + localTip;
  const dir = priceDirection?.[ride.id] || 'same';
  const isBestValue = ride.tags?.includes('best-value');
  const isCheapest = ride.tags?.includes('cheapest');
  const isSurge = ride.isSurge;

  return (
    <div
      className={`relative rounded-3xl p-5 transition-all duration-300 cursor-pointer group select-none
        ${isBestValue
          ? 'bg-brand-600/8 border border-brand-500/30 best-glow'
          : isSurge
          ? 'bg-rose-500/5 border border-rose-500/20 surge-glow'
          : 'border border-white/8 hover:border-white/16'
        }
        hover:-translate-y-1 hover:shadow-card-dark
      `}
      style={{ background: isBestValue ? 'rgba(99,102,241,0.06)' : isSurge ? 'rgba(244,63,94,0.04)' : 'rgba(255,255,255,0.03)' }}
      onClick={() => setExpanded(v => !v)}
    >
      {/* Best value glow ring */}
      {isBestValue && (
        <div className="absolute inset-0 rounded-3xl opacity-20 pointer-events-none"
          style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.3) 0%, transparent 60%)' }} />
      )}

      {/* Top row */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-2xl transition-all
            ${isBestValue ? 'bg-brand-500/20' : 'bg-white/8'}`}>
            {ride.icon}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-white font-display font-bold text-base">{ride.name}</span>
              <span className="text-white/30 font-body text-xs">{ride.provider}</span>
            </div>
            <div className="flex items-center gap-3 mt-0.5">
              <span className="flex items-center gap-1 text-white/40 font-body text-xs">
                <Star size={10} className="text-amber-400 fill-amber-400" />
                {ride.driverRating}
              </span>
              <span className="flex items-center gap-1 text-white/40 font-body text-xs">
                <Users size={10} />
                {ride.capacity}
              </span>
              <span className="flex items-center gap-1 text-white/40 font-body text-xs">
                <Wind size={10} className="text-emerald-400" />
                {ride.co2}kg CO₂
              </span>
            </div>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-col items-end gap-1">
          {ride.tags?.map(tag => TAG_CONFIG[tag] && (
            <span key={tag} className={`text-[10px] font-display font-semibold px-2 py-0.5 rounded-full border ${TAG_CONFIG[tag].classes}`}>
              {TAG_CONFIG[tag].label}
            </span>
          ))}
          {isSurge && !isBestValue && (
            <span className="text-[10px] font-display font-semibold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/25">
              🔺 Surge {ride.surgeMult}x
            </span>
          )}
        </div>
      </div>

      {/* Price + ETA row */}
      <div className="flex items-center justify-between">
        <div className="flex items-end gap-2">
          <span className={`font-display font-bold text-2xl transition-all duration-300 ${
            isFlashing ? 'scale-110' : 'scale-100'
          } ${
            dir === 'up' ? 'text-rose-400' : dir === 'down' ? 'text-emerald-400' : 'text-white'
          }`}>
            ₹{totalPrice}
          </span>
          {localTip > 0 && (
            <span className="text-white/30 font-body text-xs mb-0.5">incl. ₹{localTip} tip</span>
          )}
          <div className="flex items-center gap-1 mb-0.5">
            {dir === 'up' && <TrendingUp size={14} className="text-rose-400" />}
            {dir === 'down' && <TrendingDown size={14} className="text-emerald-400" />}
            {dir === 'same' && <Minus size={14} className="text-white/20" />}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="flex items-center gap-1 justify-end">
              <Clock size={12} className="text-white/40" />
              <span className="font-display font-bold text-white text-base">{ride.eta} min</span>
            </div>
            <span className="text-white/30 font-body text-xs">{ride.availableCount} nearby</span>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onBook?.(ride, localTip); }}
            disabled={isBookingLocked}
            className={`px-4 py-2 rounded-xl font-display font-semibold text-sm transition-all duration-200
              ${isBookingLocked
                ? 'bg-white/5 text-white/20 cursor-not-allowed'
                : isBestValue
                ? 'bg-brand-600 hover:bg-brand-500 text-white shadow-glow'
                : 'bg-white/10 hover:bg-white/20 text-white'
              }`}>
            {isBookingLocked ? '⏳' : 'Book'}
          </button>
        </div>
      </div>

      {/* Surge bar */}
      {ride.surgeMult > 1 && (
        <div className="mt-3">
          <div className="flex justify-between text-xs font-body text-white/30 mb-1">
            <span>Surge multiplier</span>
            <span className={ride.surgeMult > 1.3 ? 'text-rose-400' : 'text-amber-400'}>{ride.surgeMult}x</span>
          </div>
          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${ride.surgeMult > 1.3 ? 'bg-rose-500' : 'bg-amber-500'}`}
              style={{ width: `${Math.min(100, (ride.surgeMult - 0.9) / 1.1 * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Expanded section */}
      {expanded && (
        <div className="mt-4 pt-4 border-t border-white/8 space-y-4 animate-slide-up" onClick={e => e.stopPropagation()}>
          {/* Price chart */}
          {ride.priceHistory?.length > 1 && (
            <div>
              <p className="text-white/40 font-body text-xs mb-2 uppercase tracking-wider">Price History (last 9 ticks)</p>
              <PriceChart data={ride.priceHistory} />
            </div>
          )}

          {/* Comfort rating */}
          <div>
            <p className="text-white/40 font-body text-xs mb-2 uppercase tracking-wider">Comfort</p>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${
                  i < Math.floor(ride.comfortRating) ? 'bg-brand-500' : 'bg-white/10'
                }`} />
              ))}
              <span className="text-white/50 font-mono text-xs ml-1">{ride.comfortRating}/5</span>
            </div>
          </div>

          {/* Tip simulator */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-white/40 font-body text-xs uppercase tracking-wider">Tip Simulator</p>
              <span className="text-brand-400 font-mono text-xs">₹{localTip} tip → -{Math.max(0, Math.floor(localTip / 20))} min ETA</span>
            </div>
            <input
              type="range" min={0} max={100} step={10}
              value={localTip}
              onChange={e => setLocalTip(Number(e.target.value))}
              className="w-full accent-brand-500"
            />
            <div className="flex justify-between text-xs text-white/20 font-mono mt-1">
              <span>₹0</span><span>₹50</span><span>₹100</span>
            </div>
          </div>

          {/* Driver info */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-white/3">
            <div className="w-8 h-8 rounded-xl bg-brand-600/30 flex items-center justify-center text-sm">👤</div>
            <div>
              <p className="text-white font-display text-sm font-semibold">{ride.driverName}</p>
              <p className="text-white/40 font-body text-xs">⭐ {ride.driverRating} · {ride.availableCount} rides today</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
