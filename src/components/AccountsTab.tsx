'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, Shield, Trash2, UserPlus, ChevronRight, AlertTriangle } from 'lucide-react';
import GlassCard from './GlassCard';
import GradientButton from './GradientButton';
import StatusBadge from './StatusBadge';
import AddAccountModal from './AddAccountModal';
import { useAccountsStore } from '@/lib/store-accounts';
import { useSettingsStore } from '@/lib/store-settings';
import { useThemeColors } from '@/lib/use-theme';
import { translations } from '@/i18n/translations';

export default function AccountsTab() {
  const { accounts, removeAccount } = useAccountsStore();
  const { language } = useSettingsStore();
  const tc = useThemeColors();
  const t = translations[language].accounts;
  const [showAddModal, setShowAddModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const handleDelete = (phone: string) => {
    removeAccount(phone);
    setConfirmDelete(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className={`text-2xl font-bold ${tc.textPrimary}`}>{t.title}</h1>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#6C63FF] to-[#00BFA6] text-white font-medium text-sm"
        >
          <UserPlus size={16} />
          {t.addAccount}
        </motion.button>
      </div>

      {/* Account List */}
      {accounts.length === 0 ? (
        <GlassCard className="p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#6C63FF]/20 flex items-center justify-center mx-auto mb-4">
            <Phone size={28} className="text-[#6C63FF]" />
          </div>
          <h3 className={`${tc.textPrimary} font-semibold text-lg mb-1`}>{t.noAccounts}</h3>
          <p className={`${tc.textFaint} text-sm mb-4`}>{t.noAccountsDesc}</p>
          <GradientButton onClick={() => setShowAddModal(true)}>
            <span className="flex items-center justify-center gap-2">
              <UserPlus size={16} />
              {t.addAccount}
            </span>
          </GradientButton>
        </GlassCard>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {accounts.map((account, index) => (
              <motion.div
                key={account.phoneNumber}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.05 }}
              >
                <GlassCard className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#6C63FF] to-[#BD93F9] flex items-center justify-center shrink-0">
                      <span className="text-white font-bold text-sm">
                        {(account.firstName || account.phoneNumber)[0].toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`${tc.textPrimary} font-medium text-sm truncate`}>
                          {account.firstName
                            ? `${account.firstName} ${account.lastName || ''}`
                            : account.phoneNumber}
                        </span>
                        <StatusBadge
                          status={account.isAuthorized ? 'authorized' : 'unauthorized'}
                          label={account.isAuthorized ? t.authorized : t.unauthorized}
                        />
                      </div>
                      <p className={`${tc.textFaint} text-xs mt-0.5 truncate`}>
                        <Phone size={10} className="inline mr-1" />
                        {account.phoneNumber}
                      </p>
                      {account.lastActive && (
                        <p className={`${tc.textSubtle} text-xs mt-0.5`}>
                          {t.lastActive}: {new Date(account.lastActive).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {account.isAuthorized && (
                        <Shield size={16} className="text-[#50FA7B]" />
                      )}
                      {confirmDelete === account.phoneNumber ? (
                        <div className="flex gap-1">
                          <motion.button
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            onClick={() => handleDelete(account.phoneNumber)}
                            className="p-1.5 rounded-lg bg-[#FF5555]/20 text-[#FF5555] hover:bg-[#FF5555]/30"
                          >
                            <AlertTriangle size={14} />
                          </motion.button>
                          <motion.button
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            onClick={() => setConfirmDelete(null)}
                            className={`p-1.5 rounded-lg ${tc.bgSurface} ${tc.textMuted} ${tc.bgHover}`}
                          >
                            <ChevronRight size={14} />
                          </motion.button>
                        </div>
                      ) : (
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => setConfirmDelete(account.phoneNumber)}
                          className={`p-1.5 rounded-lg hover:bg-[#FF5555]/20 ${tc.textSubtle} hover:text-[#FF5555] transition-colors`}
                        >
                          <Trash2 size={14} />
                        </motion.button>
                      )}
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add Account Modal */}
      <AnimatePresence>
        {showAddModal && (
          <AddAccountModal onClose={() => setShowAddModal(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
