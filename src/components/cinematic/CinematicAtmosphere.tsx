'use client';

import React from 'react';

const BIOLUMINESCENT_MOTES = [
  { left: '8%', top: '18%', size: 'w-1.5 h-1.5', delay: '0s', duration: '11s', color: 'bg-lorvia-gold' },
  { left: '22%', top: '65%', size: 'w-1 h-1', delay: '-3s', duration: '14s', color: 'bg-lorvia-stormlight' },
  { left: '37%', top: '28%', size: 'w-2 h-2', delay: '-6s', duration: '16s', color: 'bg-lorvia-goldLight' },
  { left: '54%', top: '76%', size: 'w-1.5 h-1.5', delay: '-2s', duration: '13s', color: 'bg-lorvia-stormlight' },
  { left: '68%', top: '22%', size: 'w-1 h-1', delay: '-8s', duration: '15s', color: 'bg-lorvia-gold' },
  { left: '81%', top: '54%', size: 'w-2 h-2', delay: '-4s', duration: '17s', color: 'bg-lorvia-goldLight' },
  { left: '91%', top: '34%', size: 'w-1.5 h-1.5', delay: '-7s', duration: '12s', color: 'bg-lorvia-stormlight' },
  { left: '14%', top: '84%', size: 'w-1 h-1', delay: '-5s', duration: '14s', color: 'bg-lorvia-gold' },
];

/**
 * Global Way of Water cinematic overlay:
 * - Sunlit underwater caustic rays from the surface
 * - Floating bioluminescent ocean spores/motes
 * - Subtle widescreen filmic edge vignette
 */
export const CinematicAtmosphere: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[1] overflow-hidden"
    >
      {/* Underwater Sunlit Caustic Rays */}
      <div
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[140vw] h-[65vh] opacity-35 animate-caustic-drift"
        style={{
          background:
            'conic-gradient(from 165deg at 50% 0%, transparent 0deg, rgba(56, 226, 216, 0.14) 14deg, transparent 28deg, rgba(56, 189, 248, 0.12) 42deg, transparent 58deg, rgba(56, 226, 216, 0.10) 75deg, transparent 92deg)',
          filter: 'blur(24px)',
        }}
      />

      {/* Floating Bioluminescent Motes */}
      {BIOLUMINESCENT_MOTES.map((mote, idx) => (
        <span
          key={idx}
          className={`absolute rounded-full ${mote.size} ${mote.color} opacity-45 blur-[0.5px] animate-mote-float shadow-[0_0_10px_rgba(56,226,216,0.75)]`}
          style={{
            left: mote.left,
            top: mote.top,
            animationDelay: mote.delay,
            animationDuration: mote.duration,
          }}
        />
      ))}

      {/* Subtle Widescreen Filmic Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 85% at 50% 50%, transparent 55%, rgba(2, 10, 18, 0.55) 100%)',
        }}
      />
    </div>
  );
};
