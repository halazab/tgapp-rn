'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useSettingsStore } from '@/lib/store-settings';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export default function GlassCard({ children, className = '', onClick }: GlassCardProps) {
  const { theme } = useSettingsStore();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      onClick={onClick}
      className={`
        backdrop-blur-xl rounded-2xl
        ${theme === 'dark'
          ? 'bg-white/5 border border-white/10'
          : 'bg-white border border-gray-200 shadow-sm'
        }
        ${onClick ? `cursor-pointer transition-colors ${theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-gray-50'}` : ''}
        ${className}
      `}
    >
      <>{children}</>
    </motion.div>
  );
}
