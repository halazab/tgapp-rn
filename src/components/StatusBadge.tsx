'use client';

import React from 'react';

interface StatusBadgeProps {
  status: 'authorized' | 'unauthorized' | 'running' | 'paused' | 'completed' | 'failed' | 'idle';
  label: string;
}

export default function StatusBadge({ status, label }: StatusBadgeProps) {
  const colors: Record<string, string> = {
    authorized: 'bg-[#50FA7B]/20 text-[#50FA7B] border-[#50FA7B]/30',
    unauthorized: 'bg-[#FF5555]/20 text-[#FF5555] border-[#FF5555]/30',
    running: 'bg-[#6C63FF]/20 text-[#6C63FF] border-[#6C63FF]/30',
    paused: 'bg-[#FFB86C]/20 text-[#FFB86C] border-[#FFB86C]/30',
    completed: 'bg-[#50FA7B]/20 text-[#50FA7B] border-[#50FA7B]/30',
    failed: 'bg-[#FF5555]/20 text-[#FF5555] border-[#FF5555]/30',
    idle: 'bg-white/10 text-white/50 border-white/10',
  };

  const dots: Record<string, string> = {
    authorized: 'bg-[#50FA7B]',
    unauthorized: 'bg-[#FF5555]',
    running: 'bg-[#6C63FF] animate-pulse',
    paused: 'bg-[#FFB86C]',
    completed: 'bg-[#50FA7B]',
    failed: 'bg-[#FF5555]',
    idle: 'bg-white/30',
  };

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border
        ${colors[status] || colors.idle}
      `}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dots[status] || dots.idle}`} />
      {label}
    </span>
  );
}
