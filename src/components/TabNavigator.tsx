'use client';

import React from 'react';
import { Home, Users, Download, UserPlus, Settings } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSettingsStore } from '@/lib/store-settings';
import { translations } from '@/i18n/translations';

export type TabId = 'home' | 'accounts' | 'scraper' | 'adder' | 'settings';

interface TabNavigatorProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const tabs: { id: TabId; icon: React.ElementType }[] = [
  { id: 'home', icon: Home },
  { id: 'accounts', icon: Users },
  { id: 'scraper', icon: Download },
  { id: 'adder', icon: UserPlus },
  { id: 'settings', icon: Settings },
];

export default function TabNavigator({ activeTab, onTabChange }: TabNavigatorProps) {
  const { language, theme } = useSettingsStore();
  const t = translations[language].nav;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50">
      <div className={`${theme === 'dark' ? 'bg-[#0F0F1E]/95' : 'bg-white/95'} backdrop-blur-xl border-t ${theme === 'dark' ? 'border-white/10' : 'border-gray-200'}`}>
        <div className="max-w-lg mx-auto flex items-center justify-around py-2 px-2">
          {tabs.map(({ id, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => onTabChange(id)}
                className="relative flex flex-col items-center justify-center py-1.5 px-3 min-w-[60px] rounded-xl transition-colors"
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-[#6C63FF]/20 rounded-xl"
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
                <Icon
                  size={22}
                  className={`relative z-10 transition-colors ${
                    isActive ? 'text-[#6C63FF]' : theme === 'dark' ? 'text-white/40' : 'text-gray-400'
                  }`}
                />
                <span
                  className={`relative z-10 text-[10px] mt-0.5 font-medium transition-colors ${
                    isActive ? 'text-[#6C63FF]' : theme === 'dark' ? 'text-white/40' : 'text-gray-400'
                  }`}
                >
                  {t[id]}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
