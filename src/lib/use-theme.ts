'use client';

import { useSettingsStore } from './store-settings';

export function useThemeColors() {
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  return {
    isDark,
    // Text colors
    textPrimary: isDark ? 'text-white' : 'text-gray-900',
    textSecondary: isDark ? 'text-white/70' : 'text-gray-600',
    textMuted: isDark ? 'text-white/50' : 'text-gray-400',
    textFaint: isDark ? 'text-white/30' : 'text-gray-300',
    textSubtle: isDark ? 'text-white/20' : 'text-gray-200',
    // Background colors
    bgInput: isDark ? 'bg-white/5' : 'bg-gray-100',
    bgHover: isDark ? 'hover:bg-white/10' : 'hover:bg-gray-50',
    bgSurface: isDark ? 'bg-white/5' : 'bg-gray-50',
    // Border colors
    borderInput: isDark ? 'border-white/10' : 'border-gray-200',
    borderFocus: 'focus:border-[#6C63FF] focus:ring-1 focus:ring-[#6C63FF]/50',
    // Input styles
    inputClasses: `${isDark ? 'bg-white/5 border-white/10 text-white placeholder-white/30' : 'bg-gray-100 border-gray-200 text-gray-900 placeholder-gray-400'} rounded-xl px-4 py-3 border focus:outline-none focus:border-[#6C63FF] focus:ring-1 focus:ring-[#6C63FF]/50 transition-all`,
    // Dropdown
    dropdownClasses: isDark ? 'bg-[#1E1E2E] border-white/10' : 'bg-white border-gray-200 shadow-lg',
    dropdownItemClasses: isDark ? 'text-white/70 hover:bg-white/5 hover:text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
    // Log container
    logBg: isDark ? 'bg-black/20' : 'bg-gray-100',
  };
}
