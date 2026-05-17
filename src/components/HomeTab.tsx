'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Users, CheckCircle, XCircle, SkipForward, KeyRound, UserPlus, Download, UserPlus as AddIcon } from 'lucide-react';
import GlassCard from './GlassCard';
import AnimatedCounter from './AnimatedCounter';
import StatusBadge from './StatusBadge';
import { useAccountsStore } from '@/lib/store-accounts';
import { useOperationStore } from '@/lib/store-operation';
import { useSettingsStore } from '@/lib/store-settings';
import { useThemeColors } from '@/lib/use-theme';
import { translations } from '@/i18n/translations';
import type { TabId } from './TabNavigator';

interface HomeTabProps {
  onNavigate: (tab: TabId) => void;
}

export default function HomeTab({ onNavigate }: HomeTabProps) {
  const { accounts } = useAccountsStore();
  const { operation } = useOperationStore();
  const { language } = useSettingsStore();
  const tc = useThemeColors();
  const t = translations[language].home;

  const authorizedCount = accounts.filter((a) => a.isAuthorized).length;

  const stats = [
    { icon: Users, value: accounts.length, label: t.accounts, color: 'text-[#6C63FF]', bg: 'bg-[#6C63FF]/20' },
    { icon: CheckCircle, value: authorizedCount, label: t.authorized, color: 'text-[#50FA7B]', bg: 'bg-[#50FA7B]/20' },
    { icon: XCircle, value: operation.failedCount, label: t.failed, color: 'text-[#FF5555]', bg: 'bg-[#FF5555]/20' },
    { icon: SkipForward, value: operation.skippedCount, label: t.skipped, color: 'text-[#FFB86C]', bg: 'bg-[#FFB86C]/20' },
  ];

  const actions = [
    { icon: KeyRound, label: t.manageSessions, tab: 'accounts' as TabId, gradient: 'from-[#6C63FF] to-[#BD93F9]' },
    { icon: UserPlus, label: t.loginNew, tab: 'accounts' as TabId, gradient: 'from-[#BD93F9] to-[#FF79C6]' },
    { icon: Download, label: t.extractMembers, tab: 'scraper' as TabId, gradient: 'from-[#00BFA6] to-[#50FA7B]' },
    { icon: AddIcon, label: t.addToTarget, tab: 'adder' as TabId, gradient: 'from-[#FFB86C] to-[#FF79C6]' },
  ];

  const statusLabelMap: Record<string, string> = {
    running: t.running,
    paused: t.paused,
    completed: t.completed,
    failed: t.failed_status,
    idle: '',
  };

  return (
    <div className="space-y-6">
      {/* Welcome Card */}
      <GlassCard className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className={`text-2xl font-bold ${tc.textPrimary}`}>{t.welcome} 👋</h1>
            <p className={`${tc.textMuted} mt-1 text-sm`}>
              {translations[language].app.subtitle}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#6C63FF] to-[#00BFA6] flex items-center justify-center">
            <span className="text-2xl">🦓</span>
          </div>
        </div>
      </GlassCard>

      {/* Quick Stats */}
      <div>
        <h2 className={`text-lg font-semibold ${tc.textPrimary} mb-3`}>{t.quickStats}</h2>
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <GlassCard className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                    <stat.icon size={20} className={stat.color} />
                  </div>
                  <div>
                    <AnimatedCounter value={stat.value} className={`text-xl font-bold ${tc.textPrimary}`} />
                    <p className={`${tc.textMuted} text-xs`}>{stat.label}</p>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Active Operation */}
      {operation.status !== 'idle' && (
        <div>
          <h2 className={`text-lg font-semibold ${tc.textPrimary} mb-3`}>{t.activeOp}</h2>
          <GlassCard className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className={`text-sm ${tc.textSecondary}`}>{operation.targetGroup || operation.sourceGroup}</span>
              </div>
              <StatusBadge
                status={operation.status}
                label={statusLabelMap[operation.status] || operation.status}
              />
            </div>
            {operation.totalMembers > 0 && (
              <div className="space-y-2">
                <div className={`flex justify-between text-xs ${tc.textMuted}`}>
                  <span>{operation.addedCount}/{operation.totalMembers}</span>
                  <span>{Math.round((operation.addedCount / operation.totalMembers) * 100)}%</span>
                </div>
                <div className={`w-full h-2 rounded-full overflow-hidden ${tc.isDark ? 'bg-white/10' : 'bg-gray-200'}`}>
                  <motion.div
                    className="h-full bg-gradient-to-r from-[#6C63FF] to-[#00BFA6] rounded-full"
                    initial={{ width: 0 }}
                    animate={{
                      width: `${(operation.addedCount / operation.totalMembers) * 100}%`,
                    }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <div className="flex gap-4 text-xs">
                  <span className="text-[#50FA7B]">{t.added}: {operation.addedCount}</span>
                  <span className="text-[#FF5555]">{t.failed}: {operation.failedCount}</span>
                  <span className="text-[#FFB86C]">{t.skipped}: {operation.skippedCount}</span>
                </div>
              </div>
            )}
          </GlassCard>
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <h2 className={`text-lg font-semibold ${tc.textPrimary} mb-3`}>{t.actions}</h2>
        <div className="grid grid-cols-2 gap-3">
          {actions.map((action, index) => (
            <motion.div
              key={action.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              <GlassCard
                className="p-4"
                onClick={() => onNavigate(action.tab)}
              >
                <div className="flex flex-col items-center gap-2">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.gradient} flex items-center justify-center`}>
                    <action.icon size={22} className="text-white" />
                  </div>
                  <span className={`${tc.textSecondary} text-xs text-center font-medium`}>{action.label}</span>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
