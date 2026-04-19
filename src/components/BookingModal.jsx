// src/components/BookingModal.jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Phone, Navigation, CheckCircle, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';

const QUOTES = [
  'On the way to you!',
  'Your driver is nearby',
  'Getting ready to pick you up',
  'Just a few minutes away',
];

const STEPS = ['Confirmed', 'Driver assigned', 'En route', 'Arrived'];

export default function BookingModal() {
  const { activeBooking, completeBooking } = useApp();
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState('arriving'); // arriving | arrived
  const [quoteIdx] = useState(() => Math.floor(Math.random() * QUOTES.length));
  const [ratingGiven, setRatingGiven] = useState(0);
  const [showRating, setShowRating] = useState(false);

  // Reset state when a new booking starts
  useEffect(() => {
    if (!activeBooking) return;
    setProgress(0);
    setPhase('arriving');
    setRatingGiven(0);
    setShowRating(false);
  }, [activeBooking]);

  // Progress timer — demo speed: 1 ETA minute = ~1.5 real seconds
  useEffect(() => {
    if (!activeBooking || phase === 'arrived') return;

    const eta = activeBooking.ride?.eta || 8;
    const totalMs = eta * 1500;
    const interval = 80;
    const step = (interval / totalMs) * 100;

    const timer = setInterval(() => {
      setProgress(prev => {
        const next = prev + step;
        if (next >= 100) {
          clearInterval(timer);
          setPhase('arrived');
          return 100;
        }
        return next;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [activeBooking, phase]);

  const handleDone = useCallback(() => {
    if (phase !== 'arrived') return; // cannot dismiss until arrived
    completeBooking();
  }, [phase, completeBooking]);

  if (!activeBooking) return null;

  const { ride, tip = 0, from, to } = activeBooking;
  const minsLeft = Math.max(0, Math.ceil(ride.eta - (progress / 100) * ride.eta));
  const stepIndex = progress < 25 ? 0 : progress < 50 ? 1 : progress < 85 ? 2 : 3;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Non-clickable backdrop — no dismiss on outside click while riding */}
      <div className="absolute inset-0 bg-black/75 backdrop-blur-md" />

      <div
        className="relative w-full max-w-md rounded-3xl overflow-hidden shadow-2xl"
        style={{ background: 'rgba(8,12,26,0.99)', border: '1px solid rgba(99,102,241,0.25)' }}
      >
        {/* Animated top bar */}
        <div className="h-1 w-full bg-white/5">
          <div
            className="h-full transition-all ease-linear"
            style={{
              width: `${progress}%`,
              background: phase === 'arrived'
                ? 'linear-gradient(90deg, #10b981, #34d399)'
                : 'linear-gradient(90deg, #6366f1, #8b5cf6, #ec4899)',
              transition: 'width 0.08s linear, background 0.5s',
            }}
          />
        </div>

        <div className="p-6">
          {/* Header */}
          <div className="flex items-center gap-3 mb-5">
            <div className="w-12 h-12 rounded-2xl bg-brand-600/20 border border-brand-500/20 flex items-center justify-center text-2xl flex-shrink-0">
              {ride.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-white font-display font-bold text-base leading-none">{ride.name}</h2>
                <span className="text-white/35 font-body text-xs">{ride.provider}</span>
                {ride.isSurge && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/20">
                    Surge {ride.surgeMult}x
                  </span>
                )}
              </div>
              <p className={`font-body text-xs mt-1 ${phase === 'arrived' ? 'text-emerald-400' : 'text-brand-400'}`}>
                {phase === 'arrived' ? '✅ Driver has arrived!' : QUOTES[quoteIdx]}
              </p>
            </div>
          </div>

          {/* Step tracker */}
          <div className="flex items-center gap-1 mb-5">
            {STEPS.map((s, i) => (
              <React.Fragment key={s}>
                <div className="flex flex-col items-center gap-1 flex-1">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold transition-all duration-500 ${
                    i <= stepIndex
                      ? 'bg-brand-600 text-white'
                      : 'bg-white/8 text-white/25'
                  }`}>
                    {i < stepIndex ? '✓' : i + 1}
                  </div>
                  <span className={`text-[9px] font-body text-center leading-tight transition-all ${
                    i <= stepIndex ? 'text-white/60' : 'text-white/20'
                  }`}>{s}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-px mb-4 transition-all duration-500 ${i < stepIndex ? 'bg-brand-600/60' : 'bg-white/8'}`} />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* ETA progress */}
          {phase === 'arriving' && (
            <div className="mb-5 p-3 rounded-2xl bg-white/3 border border-white/6">
              <div className="flex items-center justify-between text-xs font-body mb-2">
                <span className="flex items-center gap-1.5 text-white/40">
                  <Navigation size={10} />
                  En route to you
                </span>
                <span className="text-white/60 font-semibold">{minsLeft} min away</span>
              </div>
              <div className="h-1.5 bg-white/6 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${progress}%`,
                    background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                    transition: 'width 0.08s linear',
                  }}
                />
              </div>
            </div>
          )}

          {/* Arrived banner */}
          {phase === 'arrived' && (
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-emerald-500/12 border border-emerald-500/25 mb-5 animate-bounce-once">
              <CheckCircle className="text-emerald-400 flex-shrink-0" size={18} />
              <div>
                <p className="text-emerald-300 font-display font-bold text-sm">Your driver is here!</p>
                <p className="text-white/40 font-body text-xs">Head to the pickup point now</p>
              </div>
            </div>
          )}

          {/* Driver card */}
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/4 border border-white/8 mb-3">
            <div className="w-11 h-11 rounded-2xl bg-brand-600/25 border border-brand-500/20 flex items-center justify-center text-lg flex-shrink-0">
              👤
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-display font-bold text-sm leading-none">{ride.driverName}</p>
              <p className="text-white/35 font-body text-xs mt-1">
                ⭐ {ride.driverRating} · {ride.vehicleNumber}
              </p>
            </div>
            <a
              href={`tel:${ride.driverPhone}`}
              className="w-9 h-9 rounded-xl bg-brand-600/20 border border-brand-500/25 flex items-center justify-center text-brand-400 hover:bg-brand-600/35 transition-all flex-shrink-0"
              title="Call driver"
            >
              <Phone size={14} />
            </a>
          </div>

          {/* Phone + vehicle */}
          <div className="flex items-center justify-between px-1 mb-4 text-xs font-body">
            <span className="text-white/25">Driver phone</span>
            <span className="text-white/60 font-mono">{ride.driverPhone}</span>
          </div>

          {/* Route */}
          <div className="p-3.5 rounded-2xl bg-white/3 border border-white/6 mb-4">
            <div className="flex items-start gap-3">
              <div className="flex flex-col items-center gap-1 pt-0.5 flex-shrink-0">
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                <div className="w-px flex-1 min-h-[20px] bg-white/12" />
                <div className="w-2 h-2 rounded-full bg-rose-400" />
              </div>
              <div className="flex-1 space-y-3 min-w-0">
                <div>
                  <p className="text-white/30 text-xs font-body">Pickup</p>
                  <p className="text-white font-body text-sm font-medium truncate">{from || 'Your location'}</p>
                </div>
                <div>
                  <p className="text-white/30 text-xs font-body">Drop-off</p>
                  <p className="text-white font-body text-sm font-medium truncate">{to || 'Destination'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-center justify-between mb-5 px-1">
            <div className="flex items-center gap-2 text-white/40 font-body text-sm">
              <Clock size={13} />
              <span>{ride.eta} min ETA</span>
            </div>
            <div className="text-right">
              <span className="text-white font-display font-bold text-xl">₹{ride.price + tip}</span>
              {tip > 0 && <span className="text-white/25 font-body text-xs ml-2">incl. ₹{tip} tip</span>}
            </div>
          </div>

          {/* Rating — only show after arrived */}
          {phase === 'arrived' && !ratingGiven && (
            <div className="mb-4 p-3.5 rounded-2xl bg-white/3 border border-white/6">
              <p className="text-white/40 font-body text-xs text-center mb-2">Rate your experience</p>
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map(n => (
                  <button
                    key={n}
                    onClick={() => setRatingGiven(n)}
                    className="text-2xl hover:scale-125 transition-transform"
                  >
                    ⭐
                  </button>
                ))}
              </div>
            </div>
          )}
          {ratingGiven > 0 && (
            <p className="text-center text-emerald-400 font-body text-xs mb-4">Thanks for rating {ratingGiven}★!</p>
          )}

          {/* Action button — disabled until arrived */}
          <button
            onClick={handleDone}
            disabled={phase !== 'arrived'}
            className={`w-full py-3.5 rounded-2xl font-display font-bold text-sm transition-all ${
              phase === 'arrived'
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
                : 'bg-white/5 text-white/20 cursor-not-allowed'
            }`}
          >
            {phase === 'arrived' ? '✅ Done — Complete Ride' : `Waiting for driver · ${minsLeft} min`}
          </button>

          {phase !== 'arrived' && (
            <p className="text-center text-white/20 font-body text-xs mt-2">
              Booking is locked until your driver arrives
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
