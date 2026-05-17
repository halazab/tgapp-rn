'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun, Globe, Info, AlertTriangle, Shield } from 'lucide-react';
import GlassCard from './GlassCard';
import { useSettingsStore } from '@/lib/store-settings';
import { useThemeColors } from '@/lib/use-theme';
import { translations } from '@/i18n/translations';

export default function SettingsTab() {
  const { theme, language, setTheme, setLanguage } = useSettingsStore();
  const tc = useThemeColors();
  const t = translations[language].settings;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className={`text-2xl font-bold ${tc.textPrimary}`}>{t.title}</h1>
      </div>

      {/* Appearance */}
      <GlassCard className="p-5">
        <h3 className={`${tc.textPrimary} font-semibold mb-4 flex items-center gap-2`}>
          <Sun size={18} className="text-[#FFB86C]" />
          {t.appearance}
        </h3>

        {/* Dark Mode Toggle */}
        <div className="flex items-center justify-between py-2">
          <div className="flex items-center gap-3">
            {theme === 'dark' ? (
              <Moon size={18} className="text-[#BD93F9]" />
            ) : (
              <Sun size={18} className="text-[#FFB86C]" />
            )}
            <span className={`${tc.textSecondary} text-sm font-medium`}>{t.darkMode}</span>
          </div>
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className={`relative w-12 h-6 rounded-full transition-colors ${
              theme === 'dark' ? 'bg-[#6C63FF]' : 'bg-gray-300'
            }`}
          >
            <motion.div
              animate={{ x: theme === 'dark' ? 24 : 2 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm"
            />
          </button>
        </div>
      </GlassCard>

      {/* Language */}
      <GlassCard className="p-5">
        <h3 className={`${tc.textPrimary} font-semibold mb-4 flex items-center gap-2`}>
          <Globe size={18} className="text-[#00BFA6]" />
          {t.language}
        </h3>

        <div className="space-y-2">
          <button
            onClick={() => setLanguage('en')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-colors ${
              language === 'en'
                ? 'bg-[#6C63FF]/20 border border-[#6C63FF]/30'
                : `${tc.bgSurface} border border-transparent ${tc.bgHover}`
            }`}
          >
            <span className={`text-sm font-medium ${language === 'en' ? 'text-[#6C63FF]' : tc.textMuted}`}>
              🇬🇧 {t.english}
            </span>
            {language === 'en' && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-5 h-5 rounded-full bg-[#6C63FF] flex items-center justify-center"
              >
                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </motion.div>
            )}
          </button>
          <button
            onClick={() => setLanguage('am')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-colors ${
              language === 'am'
                ? 'bg-[#6C63FF]/20 border border-[#6C63FF]/30'
                : `${tc.bgSurface} border border-transparent ${tc.bgHover}`
            }`}
          >
            <span className={`text-sm font-medium ${language === 'am' ? 'text-[#6C63FF]' : tc.textMuted}`}>
              🇪🇹 {t.amharic}
            </span>
            {language === 'am' && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-5 h-5 rounded-full bg-[#6C63FF] flex items-center justify-center"
              >
                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </motion.div>
            )}
          </button>
        </div>
      </GlassCard>

      {/* About */}
      <GlassCard className="p-5">
        <h3 className={`${tc.textPrimary} font-semibold mb-4 flex items-center gap-2`}>
          <Info size={18} className="text-[#BD93F9]" />
          {t.about}
        </h3>

        <div className="space-y-3">
          <div className="flex items-center justify-between py-1">
            <span className={`${tc.textMuted} text-sm`}>{t.version}</span>
            <span className={`${tc.textSecondary} text-sm font-medium`}>1.0.0</span>
          </div>
          <div className="flex items-center justify-between py-1">
            <span className={`${tc.textMuted} text-sm`}>{t.developer}</span>
            <span className={`${tc.textSecondary} text-sm font-medium`}>Zebra Dev</span>
          </div>
          <div className="flex items-center justify-between py-1">
            <span className={`${tc.textMuted} text-sm`}>{t.organization}</span>
            <span className={`${tc.textSecondary} text-sm font-medium`}>INSA</span>
          </div>
          <p className={`${tc.textFaint} text-xs py-1`}>{t.description}</p>
        </div>
      </GlassCard>

      {/* Warning */}
      <GlassCard className="p-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FF5555]/20 flex items-center justify-center shrink-0">
            <AlertTriangle size={20} className="text-[#FF5555]" />
          </div>
          <div>
            <h3 className="text-[#FF5555] font-semibold text-sm mb-1">{t.warning}</h3>
            <p className={`${tc.textFaint} text-xs leading-relaxed`}>{t.warningText}</p>
          </div>
        </div>
      </GlassCard>

      {/* Footer */}
      <div className="text-center py-4">
        <div className="flex items-center justify-center gap-2 mb-1">
          <Shield size={14} className="text-[#6C63FF]" />
          <span className={`${tc.textFaint} text-xs font-medium`}>
            {translations[language].app.title}
          </span>
        </div>
        <p className={`${tc.textSubtle} text-[10px]`}>Built with ❤️ by Zebra Dev</p>
      </div>
    </div>
  );
}
