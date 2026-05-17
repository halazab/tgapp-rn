'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Download, Users, CheckCircle, ChevronDown } from 'lucide-react';
import GlassCard from './GlassCard';
import GradientButton from './GradientButton';
import { useAccountsStore } from '@/lib/store-accounts';
import { useOperationStore } from '@/lib/store-operation';
import { useSettingsStore } from '@/lib/store-settings';
import { useThemeColors } from '@/lib/use-theme';
import { translations } from '@/i18n/translations';
import { telegramService } from '@/lib/telegram';

export default function ScraperTab() {
  const { accounts } = useAccountsStore();
  const { isScraping, scrapedMembers, scrapeSource, startScraping, finishScraping, setScraping, operation } = useOperationStore();
  const { language } = useSettingsStore();
  const tc = useThemeColors();
  const t = translations[language].scraper;

  const [selectedAccount, setSelectedAccount] = useState('');
  const [sourceGroup, setSourceGroup] = useState('');
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [scrapeProgress, setScrapeProgress] = useState(0);
  const logRef = useRef<HTMLDivElement>(null);

  const authorizedAccounts = accounts.filter((a) => a.isAuthorized);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [operation.logs]);

  const handleStartScraping = async () => {
    if (!selectedAccount) return;
    if (!sourceGroup.trim()) return;

    startScraping(sourceGroup);
    setScrapeProgress(0);

    const progressInterval = setInterval(() => {
      setScrapeProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + Math.random() * 15;
      });
    }, 300);

    try {
      const members = await telegramService.getChatMembers(selectedAccount, sourceGroup);
      clearInterval(progressInterval);
      setScrapeProgress(100);
      finishScraping(members);
    } catch {
      setScraping(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className={`text-2xl font-bold ${tc.textPrimary}`}>{t.title}</h1>
        <p className={`${tc.textMuted} text-sm mt-1`}>{t.infoText}</p>
      </div>

      {/* Configuration */}
      <GlassCard className="p-5">
        <h3 className={`${tc.textPrimary} font-semibold mb-4 flex items-center gap-2`}>
          <Download size={18} className="text-[#6C63FF]" />
          {t.config}
        </h3>

        <div className="space-y-4">
          {/* Account Select */}
          <div>
            <label className={`${tc.textSecondary} text-sm font-medium mb-1.5 block`}>{t.selectAccount}</label>
            <div className="relative">
              <button
                onClick={() => setShowAccountDropdown(!showAccountDropdown)}
                className={`w-full px-4 py-3 ${tc.inputClasses} text-left flex items-center justify-between`}
              >
                <span className={selectedAccount ? tc.textPrimary : tc.textFaint}>
                  {selectedAccount
                    ? accounts.find((a) => a.phoneNumber === selectedAccount)?.firstName || selectedAccount
                    : t.chooseAccount}
                </span>
                <ChevronDown
                  size={16}
                  className={`${tc.textFaint} transition-transform ${showAccountDropdown ? 'rotate-180' : ''}`}
                />
              </button>
              {showAccountDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`absolute z-20 w-full mt-1 ${tc.dropdownClasses} rounded-xl overflow-hidden shadow-xl`}
                >
                  {authorizedAccounts.length === 0 ? (
                    <div className={`px-4 py-3 ${tc.textFaint} text-sm`}>{t.pleaseSelectAccount}</div>
                  ) : (
                    authorizedAccounts.map((account) => (
                      <button
                        key={account.phoneNumber}
                        onClick={() => {
                          setSelectedAccount(account.phoneNumber);
                          setShowAccountDropdown(false);
                        }}
                        className={`w-full px-4 py-2.5 text-left ${tc.dropdownItemClasses} transition-colors text-sm flex items-center gap-2`}
                      >
                        <div className="w-7 h-7 rounded-lg bg-[#6C63FF]/20 flex items-center justify-center text-[#6C63FF] text-xs font-bold">
                          {(account.firstName || account.phoneNumber)[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium">{account.firstName || account.phoneNumber}</div>
                          <div className={`${tc.textFaint} text-xs`}>{account.phoneNumber}</div>
                        </div>
                      </button>
                    ))
                  )}
                </motion.div>
              )}
            </div>
          </div>

          {/* Source Group */}
          <div>
            <label className={`${tc.textSecondary} text-sm font-medium mb-1.5 block`}>{t.sourceLabel}</label>
            <input
              type="text"
              value={sourceGroup}
              onChange={(e) => setSourceGroup(e.target.value)}
              placeholder={t.sourcePlaceholder}
              className={`w-full ${tc.inputClasses}`}
            />
          </div>

          {/* Start Button */}
          <GradientButton
            onClick={handleStartScraping}
            disabled={isScraping || !selectedAccount || !sourceGroup.trim()}
          >
            {isScraping ? (
              <span className="flex items-center justify-center gap-2">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                />
                {t.scraping}
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <Download size={16} />
                {t.startScraping}
              </span>
            )}
          </GradientButton>

          {/* Validation Messages */}
          {!selectedAccount && sourceGroup.trim() && (
            <p className="text-[#FFB86C] text-xs">{t.pleaseSelectAccount}</p>
          )}
          {selectedAccount && !sourceGroup.trim() && (
            <p className="text-[#FFB86C] text-xs">{t.pleaseEnterGroup}</p>
          )}
        </div>
      </GlassCard>

      {/* Scrape Progress */}
      {isScraping && (
        <GlassCard className="p-4">
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className={tc.textMuted}>{t.scraping}</span>
              <span className="text-[#6C63FF] font-medium">{Math.round(scrapeProgress)}%</span>
            </div>
            <div className={`w-full h-2 rounded-full overflow-hidden ${tc.isDark ? 'bg-white/10' : 'bg-gray-200'}`}>
              <motion.div
                className="h-full bg-gradient-to-r from-[#6C63FF] to-[#00BFA6] rounded-full"
                animate={{ width: `${scrapeProgress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        </GlassCard>
      )}

      {/* Results */}
      {scrapedMembers.length > 0 && !isScraping && (
        <GlassCard className="p-5">
          <h3 className={`${tc.textPrimary} font-semibold mb-3 flex items-center gap-2`}>
            <Users size={18} className="text-[#00BFA6]" />
            {t.results}
          </h3>

          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 bg-[#00BFA6]/20 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-[#00BFA6]">{scrapedMembers.length}</p>
              <p className={`${tc.textMuted} text-xs`}>{t.membersFound}</p>
            </div>
          </div>

          {/* Member list preview */}
          <div className="max-h-48 overflow-y-auto space-y-2 mb-4 pr-1 custom-scrollbar">
            {scrapedMembers.slice(0, 50).map((member) => (
              <div key={member.userId} className={`flex items-center gap-2 py-1.5 px-2 rounded-lg ${tc.bgHover}`}>
                <div className="w-7 h-7 rounded-full bg-[#6C63FF]/20 flex items-center justify-center text-[#6C63FF] text-xs font-bold shrink-0">
                  {member.firstName[0]}
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`${tc.textSecondary} text-xs truncate`}>{member.firstName} {member.lastName}</p>
                  <p className={`${tc.textFaint} text-[10px] truncate`}>@{member.username}</p>
                </div>
              </div>
            ))}
            {scrapedMembers.length > 50 && (
              <p className={`${tc.textFaint} text-xs text-center py-2`}>
                +{scrapedMembers.length - 50} more members...
              </p>
            )}
          </div>

          {scrapeSource && (
            <div className="flex items-center gap-2 p-3 bg-[#50FA7B]/10 border border-[#50FA7B]/20 rounded-xl">
              <CheckCircle size={16} className="text-[#50FA7B] shrink-0" />
              <p className="text-[#50FA7B] text-xs">{t.scrapedReady}</p>
            </div>
          )}
        </GlassCard>
      )}

      {/* Logs */}
      {operation.logs.length > 0 && (
        <GlassCard className="p-4">
          <h3 className={`${tc.textMuted} text-xs font-semibold mb-2 uppercase tracking-wider`}>Logs</h3>
          <div ref={logRef} className={`max-h-32 overflow-y-auto space-y-1 custom-scrollbar ${tc.logBg} rounded-xl p-2`}>
            {operation.logs.map((log, i) => (
              <p key={i} className={`${tc.textFaint} text-xs font-mono`}>
                <span className={tc.textSubtle}>[{new Date().toLocaleTimeString()}]</span> {log}
              </p>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );
}
