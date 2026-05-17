'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface GradientButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  variant?: 'primary' | 'danger' | 'success';
}

export default function GradientButton({
  children,
  onClick,
  disabled = false,
  className = '',
  variant = 'primary',
}: GradientButtonProps) {
  const gradients = {
    primary: 'from-[#6C63FF] to-[#00BFA6]',
    danger: 'from-[#FF5555] to-[#FF79C6]',
    success: 'from-[#00BFA6] to-[#50FA7B]',
  };

  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={`
        w-full py-3 px-6 rounded-xl font-semibold text-white
        bg-gradient-to-r ${gradients[variant]}
        shadow-lg shadow-[#6C63FF]/20
        transition-all duration-200
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-xl hover:shadow-[#6C63FF]/30 active:shadow-md'}
        ${className}
      `}
    >
      <>{children}</>
    </motion.button>
  );
}
