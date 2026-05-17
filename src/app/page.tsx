'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TabNavigator, { TabId } from '@/components/TabNavigator';
import HomeTab from '@/components/HomeTab';
import AccountsTab from '@/components/AccountsTab';
import ScraperTab from '@/components/ScraperTab';
import AdderTab from '@/components/AdderTab';
import SettingsTab from '@/components/SettingsTab';
import { useSettingsStore } from '@/lib/store-settings';
import { translations } from '@/i18n/translations';

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [mounted, setMounted] = useState(false);
  const { theme, language } = useSettingsStore();
  const t = translations[language].app;

  useEffect(() => {
    setMounted(true);
  }, []);

  // Apply theme
  useEffect(() => {
    if (!mounted) return;
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.style.backgroundColor = '#0F0F1E';
      document.body.style.color = '#FFFFFF';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.style.backgroundColor = '#F5F5FA';
      document.body.style.color = '#1E1E2E';
    }
  }, [theme, mounted]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#0F0F1E] flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#6C63FF] to-[#00BFA6] flex items-center justify-center mx-auto mb-4 shadow-xl shadow-[#6C63FF]/30">
            <span className="text-4xl">🦓</span>
          </div>
          <h1 className="text-white text-xl font-bold">Zebra TG</h1>
          <motion.div
            className="mt-4 w-8 h-1 bg-gradient-to-r from-[#6C63FF] to-[#00BFA6] rounded-full mx-auto"
            animate={{ scaleX: [1, 1.5, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        </motion.div>
      </div>
    );
  }

  const bgColor = theme === 'dark' ? 'bg-[#0F0F1E]' : 'bg-[#F5F5FA]';

  return (
    <div className={`min-h-screen ${bgColor} transition-colors duration-300`}>
      {/* Header */}
      <header className={`sticky top-0 z-40 backdrop-blur-xl ${theme === 'dark' ? 'bg-[#0F0F1E]/80 border-white/5' : 'bg-white/80 border-gray-200'} border-b`}>
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6C63FF] to-[#00BFA6] flex items-center justify-center shadow-lg shadow-[#6C63FF]/20">
              <span className="text-base">🦓</span>
            </div>
            <div>
              <h1 className={`${theme === 'dark' ? 'text-white' : 'text-gray-900'} text-sm font-bold leading-tight`}>{t.title}</h1>
              <p className={`${theme === 'dark' ? 'text-white/30' : 'text-gray-400'} text-[10px] leading-tight hidden sm:block`}>{t.subtitle}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-lg mx-auto px-4 py-4 pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'home' && <HomeTab onNavigate={setActiveTab} />}
            {activeTab === 'accounts' && <AccountsTab />}
            {activeTab === 'scraper' && <ScraperTab />}
            {activeTab === 'adder' && <AdderTab />}
            {activeTab === 'settings' && <SettingsTab />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Tab Navigator */}
      <TabNavigator activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
