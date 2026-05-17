'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Language } from '@/i18n/translations';

interface SettingsState {
  theme: 'dark' | 'light';
  language: Language;
  setTheme: (theme: 'dark' | 'light') => void;
  setLanguage: (language: Language) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'dark',
      language: 'en',
      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),
    }),
    {
      name: 'zebra-tg-settings',
    }
  )
);
