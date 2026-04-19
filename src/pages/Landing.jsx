// src/pages/Landing.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, TrendingDown, Shield, Star, ChevronDown } from 'lucide-react';

const TICKER_ITEMS = [
  { city: 'Bangalore', saving: '₹47' },
  { city: 'Mumbai', saving: '₹62' },
  { city: 'Delhi', saving: '₹38' },
  { city: 'Hyderabad', saving: '₹55' },
];

const STATS = [
  { value: '2.4M+', label: 'Rides Compared' },
  { value: '₹8.2Cr', label: 'Total Saved' },
  { value: '94%', label: 'Accuracy Rate' },
  { value: '4.9★', label: 'User Rating' },
];

const FEATURES = [
  {
    icon: '⚡',
    title: 'Real-Time Prices',
    desc: 'Live price feeds across Uber, Ola & Rapido updated every 4 seconds.',
    color: 'from-amber-500/20 to-orange-500/10',
    border: 'border-amber-500/20',
  },
  {
    icon: '🧠',
    title: 'AI Recommendations',
    desc: 'Smart scoring engine tags the cheapest, fastest & best-value rides instantly.',
    color: 'from-brand-500/20 to-violet-500/10',
    border: 'border-brand-500/20',
  },
  {
    icon: '💸',
    title: 'Wait & Save',
    desc: 'Predictive alerts tell you exactly when to book to save the most money.',
    color: 'from-emerald-500/20 to-teal-500/10',
    border: 'border-emerald-500/20',
  },
  {
    icon: '📊',
    title: 'Price History',
    desc: 'See how prices fluctuate over time and identify patterns.',
    color: 'from-cyan-500/20 to-blue-500/10',
    border: 'border-cyan-500/20',
  },
];

export default function Landing() {
  const [tickerIndex, setTickerIndex] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const t = setInterval(() => setTickerIndex(i => (i + 1) % TICKER_ITEMS.length), 2500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const handler = (e) => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', handler);
    return () => window.removeEventListener('mousemove', handler);
  }, []);

  return (
    <div className="min-h-screen bg-surface-950 text-white overflow-hidden relative">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none">
        <div
          className="absolute w-[800px] h-[800px] rounded-full opacity-10 blur-3xl transition-all duration-1000"
          style={{
            background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)',
            left: mousePos.x - 400,
            top: mousePos.y - 400,
          }}
        />
        <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full opacity-8 blur-3xl"
          style={{ background: 'radial-gradient(circle, #06b6d4 0%, transparent 70%)' }} />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full opacity-6 blur-3xl"
          style={{ background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)' }} />
      </div>

      {/* Grid overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 py-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center text-sm">🚗</div>
          <span className="font-display font-bold text-lg tracking-tight">RouteScout<span className="text-brand-400"> AI</span></span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-white/60 hover:text-white font-body text-sm transition-colors px-4 py-2">Sign In</Link>
          <Link to="/signup" className="btn-primary text-sm py-2 px-5">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 pt-16 md:pt-24 pb-20">
        {/* Live ticker */}
        <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 mb-8 text-xs font-body">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-white/50">Live in</span>
          <span className="text-emerald-400 font-semibold transition-all duration-500">
            {TICKER_ITEMS[tickerIndex].city}
          </span>
          <span className="text-white/50">· Avg saving</span>
          <span className="text-emerald-400 font-semibold">{TICKER_ITEMS[tickerIndex].saving}/ride</span>
        </div>

        <div className="max-w-4xl">
          <h1 className="font-display text-5xl md:text-7xl font-bold leading-[1.05] tracking-tight mb-6">
            Stop overpaying
            <br />
            <span className="gradient-text">for every ride.</span>
          </h1>
          <p className="text-white/50 font-body text-lg md:text-xl leading-relaxed max-w-xl mb-10">
            AI-powered price intelligence across all ride apps. Know exactly when to book, which to pick, and how much you'll save — in real time.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/signup" className="btn-primary flex items-center gap-2 text-base py-3.5 px-7">
              Start comparing free
              <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="btn-ghost flex items-center gap-2 text-base">
              <span className="text-white/60">Already have an account?</span>
              <span className="text-brand-400">Sign in</span>
            </Link>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16">
          {STATS.map(s => (
            <div key={s.label} className="glass rounded-2xl p-5 text-center">
              <div className="font-display text-2xl font-bold gradient-text mb-1">{s.value}</div>
              <div className="text-white/40 font-body text-xs">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Mock Dashboard Preview */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 pb-20">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-surface-950 z-10 pointer-events-none rounded-3xl" />
          <div className="glass rounded-3xl p-1.5 shadow-card-dark">
            <div className="bg-surface-900 rounded-[20px] p-4 md:p-6">
              {/* Mock search bar */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex-1 h-10 rounded-xl bg-white/5 border border-white/8 flex items-center px-4">
                  <span className="text-white/30 text-sm font-body">Koramangala → MG Road · 6.2km</span>
                </div>
                <div className="h-10 w-24 rounded-xl bg-brand-600/80 flex items-center justify-center">
                  <span className="text-white text-sm font-display font-semibold">Compare</span>
                </div>
              </div>
              {/* Mock ride cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  { name: 'Bike', icon: '🏍️', price: '₹52', eta: '4 min', badge: 'Cheapest', badgeColor: 'bg-emerald-500/20 text-emerald-400' },
                  { name: 'Mini', icon: '🚗', price: '₹124', eta: '5 min', badge: 'Best Value', badgeColor: 'bg-brand-500/20 text-brand-400' },
                  { name: 'Sedan', icon: '🚙', price: '₹188', eta: '8 min', badge: null, badgeColor: null },
                ].map((r, i) => (
                  <div key={r.name} className={`rounded-2xl p-4 border transition-all ${i === 1 ? 'bg-brand-600/10 border-brand-500/30' : 'bg-white/3 border-white/8'}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{r.icon}</span>
                        <span className="text-white font-display font-semibold text-sm">{r.name}</span>
                      </div>
                      {r.badge && <span className={`text-xs font-body px-2 py-0.5 rounded-full ${r.badgeColor}`}>{r.badge}</span>}
                    </div>
                    <div className="flex items-end justify-between">
                      <span className="text-white font-display text-xl font-bold">{r.price}</span>
                      <span className="text-white/40 font-body text-xs">{r.eta}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 pb-24">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-3">Everything you need to ride smarter</h2>
          <p className="text-white/40 font-body">Built for the daily commuter who's tired of guessing.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FEATURES.map(f => (
            <div key={f.title} className={`relative rounded-3xl p-6 bg-gradient-to-br ${f.color} border ${f.border} overflow-hidden group hover:-translate-y-1 transition-transform duration-300`}>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.03) 0%, transparent 70%)' }} />
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="font-display font-bold text-lg mb-2">{f.title}</h3>
              <p className="text-white/50 font-body text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 max-w-3xl mx-auto px-6 md:px-12 pb-24 text-center">
        <div className="glass rounded-3xl p-10 md:p-14">
          <div className="text-4xl mb-4 animate-float inline-block">🚀</div>
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            Ready to save on every ride?
          </h2>
          <p className="text-white/50 font-body mb-8">Join 2.4 million smart commuters. Free forever.</p>
          <Link to="/signup" className="btn-primary inline-flex items-center gap-2 text-base py-3.5 px-8">
            Create free account
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 px-6 md:px-12 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-brand-600 flex items-center justify-center text-xs">🚗</div>
          <span className="font-display font-semibold text-sm text-white/60">RouteScout AI</span>
        </div>
        <p className="text-white/30 font-body text-xs">Built with ❤️ for smart commuters · By Jay · 2026</p>
      </footer>
    </div>
  );
}
