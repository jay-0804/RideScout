// src/components/Map/SimulatedMap.jsx
import React, { useEffect, useRef, useState } from 'react';

const BLIP_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#06b6d4'];

function CanvasMap({ from, to, rides }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const blipsRef = useRef([]);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth * window.devicePixelRatio;
    canvas.height = canvas.offsetHeight * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;

    const roads = [
      { x1: 0.1, y1: 0.3, x2: 0.9, y2: 0.3 },
      { x1: 0.1, y1: 0.6, x2: 0.9, y2: 0.6 },
      { x1: 0.3, y1: 0.1, x2: 0.3, y2: 0.9 },
      { x1: 0.6, y1: 0.1, x2: 0.6, y2: 0.9 },
      { x1: 0.1, y1: 0.1, x2: 0.9, y2: 0.9 },
      { x1: 0.1, y1: 0.9, x2: 0.5, y2: 0.4 },
      { x1: 0.5, y1: 0.4, x2: 0.9, y2: 0.2 },
    ];

    if (blipsRef.current.length === 0) {
      blipsRef.current = Array.from({ length: 8 }, (_, i) => ({
        x: 0.1 + Math.random() * 0.8,
        y: 0.1 + Math.random() * 0.8,
        vx: (Math.random() - 0.5) * 0.003,
        vy: (Math.random() - 0.5) * 0.003,
        color: BLIP_COLORS[i % BLIP_COLORS.length],
        size: 4 + Math.random() * 4,
      }));
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#0a0e1c';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(255,255,255,0.03)';
      ctx.lineWidth = 1;
      for (let i = 0; i < w; i += 30) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke(); }
      for (let j = 0; j < h; j += 30) { ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(w, j); ctx.stroke(); }

      roads.forEach(r => {
        ctx.beginPath();
        ctx.moveTo(r.x1 * w, r.y1 * h);
        ctx.lineTo(r.x2 * w, r.y2 * h);
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      const fromPt = { x: 0.2 * w, y: 0.65 * h };
      const toPt = { x: 0.75 * w, y: 0.25 * h };
      const t = (Math.sin(timeRef.current * 0.02) + 1) / 2;

      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(fromPt.x, fromPt.y);
      ctx.quadraticCurveTo(fromPt.x + 80, fromPt.y - 80, toPt.x, toPt.y);
      ctx.strokeStyle = 'rgba(99,102,241,0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      const cx = fromPt.x + (toPt.x - fromPt.x) * t;
      const cy = fromPt.y + (toPt.y - fromPt.y) * t - 80 * Math.sin(Math.PI * t);
      ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fillStyle = '#6366f1'; ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fillStyle = 'rgba(99,102,241,0.3)'; ctx.fill();

      ctx.beginPath(); ctx.arc(fromPt.x, fromPt.y, 8, 0, Math.PI * 2); ctx.fillStyle = '#10b981'; ctx.fill();
      ctx.beginPath(); ctx.arc(fromPt.x, fromPt.y, 14, 0, Math.PI * 2); ctx.fillStyle = 'rgba(16,185,129,0.2)'; ctx.fill();
      ctx.beginPath(); ctx.arc(toPt.x, toPt.y, 8, 0, Math.PI * 2); ctx.fillStyle = '#f43f5e'; ctx.fill();
      ctx.beginPath(); ctx.arc(toPt.x, toPt.y, 14, 0, Math.PI * 2); ctx.fillStyle = 'rgba(244,63,94,0.2)'; ctx.fill();

      blipsRef.current.forEach(blip => {
        blip.x += blip.vx; blip.y += blip.vy;
        if (blip.x < 0.05 || blip.x > 0.95) blip.vx *= -1;
        if (blip.y < 0.05 || blip.y > 0.95) blip.vy *= -1;
        const bx = blip.x * w, by = blip.y * h;
        ctx.beginPath(); ctx.arc(bx, by, blip.size, 0, Math.PI * 2); ctx.fillStyle = blip.color + '40'; ctx.fill();
        ctx.beginPath(); ctx.arc(bx, by, blip.size * 0.5, 0, Math.PI * 2); ctx.fillStyle = blip.color; ctx.fill();
      });

      ctx.font = '11px DM Sans, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillText(from || 'Pickup', fromPt.x + 14, fromPt.y + 4);
      ctx.fillText(to || 'Drop', toPt.x + 14, toPt.y + 4);

      timeRef.current++;
      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [from, to]);

  return <canvas ref={canvasRef} className="w-full h-full" />;
}

export default function SimulatedMap({ from = '', to = '', rides = [] }) {
  const hasRoute = from.trim().length > 0 && to.trim().length > 0;

  // Google Maps embed directions URL (no API key needed for basic embed)
  const gmapSrc = hasRoute
    ? `https://maps.google.com/maps?q=from:${encodeURIComponent(from + ', India')}+to:${encodeURIComponent(to + ', India')}&t=m&z=13&output=embed&iwloc=`
    : null;

  const mapsLink = hasRoute
    ? `https://www.google.com/maps/dir/${encodeURIComponent(from + ', India')}/${encodeURIComponent(to + ', India')}`
    : null;

  return (
    <div
      className="relative w-full rounded-2xl overflow-hidden border border-white/8"
      style={{ height: '260px' }}
    >
      {hasRoute ? (
        <iframe
          key={from + '|' + to}
          title="Google Maps"
          src={gmapSrc}
          width="100%"
          height="100%"
          style={{ border: 0, display: 'block' }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <CanvasMap from={from} to={to} rides={rides} />
      )}

      {/* Top-left badge */}
      <div className="absolute top-3 left-3 pointer-events-none">
        <div
          className="flex items-center gap-1.5 rounded-full px-3 py-1"
          style={{
            background: 'rgba(10,14,28,0.80)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255,255,255,0.10)',
          }}
        >
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-body text-xs" style={{ color: 'rgba(255,255,255,0.75)' }}>
            {hasRoute ? '🗺️ Google Maps' : `Live · ${rides.length} drivers nearby`}
          </span>
        </div>
      </div>

      {/* Pickup / Drop pills — top right */}
      {hasRoute && (
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 pointer-events-none">
          <div
            className="flex items-center gap-1.5 rounded-xl px-2.5 py-1"
            style={{
              background: 'rgba(10,14,28,0.82)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(16,185,129,0.35)',
              color: '#6ee7b7',
              fontSize: '11px',
              fontFamily: 'DM Sans, sans-serif',
              maxWidth: '160px',
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981', flexShrink: 0, display: 'inline-block' }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{from}</span>
          </div>
          <div
            className="flex items-center gap-1.5 rounded-xl px-2.5 py-1"
            style={{
              background: 'rgba(10,14,28,0.82)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(244,63,94,0.35)',
              color: '#fda4af',
              fontSize: '11px',
              fontFamily: 'DM Sans, sans-serif',
              maxWidth: '160px',
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#f43f5e', flexShrink: 0, display: 'inline-block' }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{to}</span>
          </div>
        </div>
      )}

      {/* Open in Google Maps link */}
      {hasRoute && (
        <div className="absolute bottom-3 right-3">
          <a
            href={mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-xl px-2.5 py-1.5"
            style={{
              background: 'rgba(10,14,28,0.85)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,0.12)',
              color: 'rgba(255,255,255,0.65)',
              fontSize: '11px',
              fontFamily: 'DM Sans, sans-serif',
              textDecoration: 'none',
            }}
          >
            ↗ Open in Google Maps
          </a>
        </div>
      )}
    </div>
  );
}
