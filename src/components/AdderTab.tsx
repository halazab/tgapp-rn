'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { UserPlus, Play, Square, RotateCcw, AlertTriangle } from 'lucide-react';
import GlassCard from './GlassCard';
import GradientButton from './GradientButton';
import StatusBadge from './StatusBadge';
import AnimatedCounter from './AnimatedCounter';
import { useAccountsStore } from '@/lib/store-accounts';
import { useOperationStore } from '@/lib/store-operation';
import { useSettingsStore } from '@/lib/store-settings';
import { useThemeColors } from '@/lib/use-theme';
import { translations } from '@/i18n/translations';
import { telegramService } from '@/lib/telegram';

export default function AdderTab() {
  const { accounts } = useAccountsStore();
  const {
    operation,
    scrapedMembers,
    scrapeSource,
    startAdding,
    updateProgress,
    addLog,
    stopProcess,
    resumeProcess,
    resetOperation,
    completeOperation,
  } = useOperationStore();
  const { language } = useSettingsStore();
  const tc = useThemeColors();
  const t = translations[language].adder;

  const [targetGroup, setTargetGroup] = useState('');
  const [delay, setDelay] = useState(5);
  const logRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef(false);

  const authorizedAccounts = accounts.filter((a) => a.isAuthorized);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [operation.logs]);

  const runAddingProcess = useCallback(
    async (target: string, accountPhone: string, membersToProcess: typeof scrapedMembers) => {
      abortRef.current = false;
      let added = 0;
      let failed = 0;
      let skipped = 0;

      for (let i = operation.currentMemberIndex; i < membersToProcess.length; i++) {
        if (abortRef.current) {
          stopProcess();
          addLog('Process stopped by user.');
          return;
        }

        const member = membersToProcess[i];

        try {
          const result = await telegramService.addChatMember(accountPhone, target, member.userId);

          if (result.success) {
            added++;
            addLog(`✅ Added ${member.firstName} ${member.lastName}`);
          } else if (result.reason === 'USER_ALREADY_MEMBER') {
            skipped++;
            addLog(`⏭️ Skipped ${member.firstName} (already member)`);
          } else if (result.reason === 'FLOOD_WAIT') {
            failed++;
            addLog(`⚠️ Rate limited. Waiting ${delay * 2}s...`);
            await new Promise((r) => setTimeout(r, delay * 2000));
            const retry = await telegramService.addChatMember(accountPhone, target, member.userId);
            if (retry.success) {
              added++;
              addLog(`✅ Added ${member.firstName} ${member.lastName} (retry)`);
            } else {
              failed++;
              addLog(`❌ Failed to add ${member.firstName} (retry failed)`);
            }
          } else {
            failed++;
            addLog(`❌ Failed: ${member.firstName} - ${result.reason}`);
          }
        } catch {
          failed++;
          addLog(`❌ Error adding ${member.firstName}`);
        }

        updateProgress(added, failed, skipped, i + 1);

        if (i < membersToProcess.length - 1 && !abortRef.current) {
          await new Promise((r) => setTimeout(r, delay * 1000));
        }
      }

      completeOperation();
      addLog(`Process completed! Added: ${added}, Failed: ${failed}, Skipped: ${skipped}`);
    },
    [delay, operation.currentMemberIndex, addLog, stopProcess, updateProgress, completeOperation]
  );

  const handleStart = () => {
    if (!targetGroup.trim()) return;
    if (scrapedMembers.length === 0) return;
    if (authorizedAccounts.length === 0) return;

    const account = authorizedAccounts[0];
    startAdding(targetGroup, account.phoneNumber);
    runAddingProcess(targetGroup, account.phoneNumber, scrapedMembers);
  };

  const handleResume = () => {
    resumeProcess();
    const account = authorizedAccounts[0];
    runAddingProcess(operation.targetGroup, account.phoneNumber, scrapedMembers);
  };

  const handleStop = () => {
    abortRef.current = true;
  };

  const handleReset = () => {
    abortRef.current = true;
    resetOperation();
    setTargetGroup('');
  };

  const isRunning = operation.status === 'running';
  const isPaused = operation.status === 'paused';
  const isCompleted = operation.status === 'completed';
  const isFailed = operation.status === 'failed';
  const progressPercent = operation.totalMembers > 0
    ? Math.round((operation.currentMemberIndex / operation.totalMembers) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className={`text-2xl font-bold ${tc.textPrimary}`}>{t.title}</h1>
      </div>

      {/* No Members Warning */}
      {scrapedMembers.length === 0 && (
        <GlassCard className="p-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFB86C]/20 flex items-center justify-center shrink-0">
              <AlertTriangle size={20} className="text-[#FFB86C]" />
            </div>
            <p className={`${tc.textMuted} text-sm`}>{t.noMembers}</p>
          </div>
        </GlassCard>
      )}

      {/* Configuration */}
      {scrapedMembers.length > 0 && !isRunning && !isPaused && !isCompleted && !isFailed && (
        <GlassCard className="p-5">
          <h3 className={`${tc.textPrimary} font-semibold mb-4 flex items-center gap-2`}>
            <UserPlus size={18} className="text-[#6C63FF]" />
            {t.config}
          </h3>

          <div className="space-y-4">
            {/* Info Badges */}
            <div className="flex gap-3">
              <div className="flex-1 bg-[#6C63FF]/10 border border-[#6C63FF]/20 rounded-xl p-3 text-center">
                <p className="text-lg font-bold text-[#6C63FF]">{authorizedAccounts.length}</p>
                <p className={`${tc.textFaint} text-[10px]`}>{t.accountsAvailable}</p>
              </div>
              <div className="flex-1 bg-[#00BFA6]/10 border border-[#00BFA6]/20 rounded-xl p-3 text-center">
                <p className="text-lg font-bold text-[#00BFA6]">{scrapedMembers.length}</p>
                <p className={`${tc.textFaint} text-[10px]`}>{t.membersReady} {scrapeSource}</p>
              </div>
            </div>

            {/* Target Group */}
            <div>
              <label className={`${tc.textSecondary} text-sm font-medium mb-1.5 block`}>{t.targetLabel}</label>
              <input
                type="text"
                value={targetGroup}
                onChange={(e) => setTargetGroup(e.target.value)}
                placeholder={t.targetPlaceholder}
                className={`w-full ${tc.inputClasses}`}
              />
            </div>

            {/* Delay */}
            <div>
              <label className={`${tc.textSecondary} text-sm font-medium mb-1.5 block`}>
                {t.delayLabel}: {delay}s
              </label>
              <input
                type="range"
                min={1}
                max={30}
                value={delay}
                onChange={(e) => setDelay(Number(e.target.value))}
                className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-[#6C63FF]"
              />
              <div className={`flex justify-between ${tc.textSubtle} text-xs mt-1`}>
                <span>1s</span>
                <span>15s</span>
                <span>30s</span>
              </div>
            </div>

            {/* Validation */}
            {authorizedAccounts.length === 0 && (
              <p className="text-[#FF5555] text-xs">{t.noAccounts}</p>
            )}
            {!targetGroup.trim() && scrapedMembers.length > 0 && (
              <p className="text-[#FFB86C] text-xs">{t.pleaseEnterTarget}</p>
            )}

            {/* Start Button */}
            <GradientButton
              onClick={handleStart}
              disabled={!targetGroup.trim() || authorizedAccounts.length === 0}
            >
              <span className="flex items-center justify-center gap-2">
                <Play size={16} />
                {t.startAdding}
              </span>
            </GradientButton>
          </div>
        </GlassCard>
      )}

      {/* Progress */}
      {(isRunning || isPaused || isCompleted || isFailed) && (
        <GlassCard className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className={`${tc.textPrimary} font-semibold flex items-center gap-2`}>
              <UserPlus size={18} className="text-[#6C63FF]" />
              {t.progress}
            </h3>
            <StatusBadge
              status={operation.status}
              label={
                isRunning ? 'Running' : isPaused ? 'Paused' : isCompleted ? 'Completed' : isFailed ? 'Failed' : 'Idle'
              }
            />
          </div>

          {/* Progress Bar */}
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className={tc.textMuted}>{operation.currentMemberIndex}/{operation.totalMembers}</span>
              <span className="text-[#6C63FF] font-medium">{progressPercent}%</span>
            </div>
            <div className={`w-full h-3 rounded-full overflow-hidden ${tc.isDark ? 'bg-white/10' : 'bg-gray-200'}`}>
              <motion.div
                className="h-full bg-gradient-to-r from-[#6C63FF] to-[#00BFA6] rounded-full"
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-2 mb-4">
            <div className={`${tc.bgSurface} rounded-xl p-2.5 text-center`}>
              <AnimatedCounter value={operation.totalMembers} className={`text-base font-bold ${tc.textPrimary}`} />
              <p className={`${tc.textFaint} text-[10px]`}>{t.total}</p>
            </div>
            <div className="bg-[#50FA7B]/10 rounded-xl p-2.5 text-center">
              <AnimatedCounter value={operation.addedCount} className="text-base font-bold text-[#50FA7B]" />
              <p className={`${tc.textFaint} text-[10px]`}>{t.added}</p>
            </div>
            <div className="bg-[#FF5555]/10 rounded-xl p-2.5 text-center">
              <AnimatedCounter value={operation.failedCount} className="text-base font-bold text-[#FF5555]" />
              <p className={`${tc.textFaint} text-[10px]`}>{t.failed}</p>
            </div>
            <div className="bg-[#FFB86C]/10 rounded-xl p-2.5 text-center">
              <AnimatedCounter value={operation.skippedCount} className="text-base font-bold text-[#FFB86C]" />
              <p className={`${tc.textFaint} text-[10px]`}>{t.skipped}</p>
            </div>
          </div>

          {/* Using Account */}
          {operation.currentAccount && (
            <p className={`${tc.textFaint} text-xs mb-3`}>
              {t.using}: {operation.currentAccount}
            </p>
          )}

          {/* Control Buttons */}
          <div className="flex gap-2">
            {isRunning && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleStop}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#FF5555]/20 text-[#FF5555] font-medium text-sm flex items-center justify-center gap-2 hover:bg-[#FF5555]/30 transition-colors"
              >
                <Square size={14} />
                {t.stopProcess}
              </motion.button>
            )}
            {isPaused && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleResume}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#50FA7B]/20 text-[#50FA7B] font-medium text-sm flex items-center justify-center gap-2 hover:bg-[#50FA7B]/30 transition-colors"
              >
                <Play size={14} />
                {t.resume}
              </motion.button>
            )}
            {(isCompleted || isFailed || isPaused) && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleReset}
                className={`flex-1 py-2.5 px-4 rounded-xl ${tc.bgSurface} ${tc.textMuted} font-medium text-sm flex items-center justify-center gap-2 ${tc.bgHover} transition-colors`}
              >
                <RotateCcw size={14} />
                {isCompleted || isFailed ? t.newOperation : t.reset}
              </motion.button>
            )}
          </div>
        </GlassCard>
      )}

      {/* Logs */}
      {operation.logs.length > 0 && (isRunning || isPaused || isCompleted || isFailed) && (
        <GlassCard className="p-4">
          <h3 className={`${tc.textMuted} text-xs font-semibold mb-2 uppercase tracking-wider`}>Logs</h3>
          <div ref={logRef} className={`max-h-48 overflow-y-auto space-y-0.5 custom-scrollbar ${tc.logBg} rounded-xl p-2`}>
            {operation.logs.map((log, i) => (
              <p key={i} className={`${tc.textFaint} text-xs font-mono leading-relaxed`}>
                {log}
              </p>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );
}
