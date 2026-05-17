'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Phone, Shield, Lock, ChevronRight, CheckCircle } from 'lucide-react';
import GlassCard from './GlassCard';
import GradientButton from './GradientButton';
import { telegramService } from '@/lib/telegram';
import { useAccountsStore } from '@/lib/store-accounts';
import { useSettingsStore } from '@/lib/store-settings';
import { useThemeColors } from '@/lib/use-theme';
import { translations } from '@/i18n/translations';

interface AddAccountModalProps {
  onClose: () => void;
}

type Step = 1 | 2 | 3;

export default function AddAccountModal({ onClose }: AddAccountModalProps) {
  const { language } = useSettingsStore();
  const tc = useThemeColors();
  const t = translations[language].addAccount;
  const { addAccount } = useAccountsStore();

  const [step, setStep] = useState<Step>(1);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const steps = [
    { num: 1, title: t.step1Title, desc: t.step1Desc, icon: Phone },
    { num: 2, title: t.step2Title, desc: t.step2Desc, icon: Shield },
    { num: 3, title: t.step3Title, desc: t.step3Desc, icon: Lock },
  ];

  const handleSendCode = async () => {
    if (!phone.trim()) return;
    setLoading(true);
    setError('');
    try {
      const result = await telegramService.login(phone);
      if (result.status === 'code_requested') {
        setStep(2);
      }
    } catch {
      setError(t.loginFailed);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim()) return;
    setLoading(true);
    setError('');
    try {
      const result = await telegramService.verifyOtp(phone, otp);
      if (result.status === 'authorized') {
        setSuccess(true);
        const accounts = telegramService.getAccounts();
        const account = accounts.find((a) => a.phoneNumber === phone);
        if (account) {
          addAccount({
            phoneNumber: account.phoneNumber,
            firstName: account.firstName,
            lastName: account.lastName,
            isAuthorized: account.isAuthorized,
            lastActive: account.lastActive,
          });
        }
        setTimeout(() => onClose(), 1500);
      } else if (result.status === 'password_required') {
        setStep(3);
      }
    } catch {
      setError(t.loginFailed);
    } finally {
      setLoading(false);
    }
  };

  const handlePassword = async () => {
    if (!password.trim()) return;
    setLoading(true);
    setError('');
    try {
      const result = await telegramService.verifyPassword(phone, password);
      if (result.status === 'authorized') {
        setSuccess(true);
        const accounts = telegramService.getAccounts();
        const account = accounts.find((a) => a.phoneNumber === phone);
        if (account) {
          addAccount({
            phoneNumber: account.phoneNumber,
            firstName: account.firstName,
            lastName: account.lastName,
            isAuthorized: account.isAuthorized,
            lastActive: account.lastActive,
          });
        }
        setTimeout(() => onClose(), 1500);
      }
    } catch {
      setError(t.loginFailed);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center"
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ type: 'spring', damping: 25 }}
        className="relative w-full max-w-md mx-4 mb-4 sm:mb-0"
      >
        <GlassCard className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-xl font-bold ${tc.textPrimary}`}>{t.title}</h2>
            <button
              onClick={onClose}
              className={`p-1.5 rounded-lg ${tc.bgHover} ${tc.textMuted} transition-colors`}
            >
              <X size={18} />
            </button>
          </div>

          {/* Steps Indicator */}
          <div className="flex items-center gap-2 mb-6">
            {steps.map((s, i) => (
              <React.Fragment key={s.num}>
                <div className={`flex items-center gap-2 ${step >= s.num ? 'text-[#6C63FF]' : tc.textFaint}`}>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                      step > s.num
                        ? 'bg-[#50FA7B] text-[#0F0F1E]'
                        : step === s.num
                        ? 'bg-[#6C63FF] text-white'
                        : `${tc.bgSurface} ${tc.textFaint}`
                    }`}
                  >
                    {step > s.num ? <CheckCircle size={14} /> : s.num}
                  </div>
                  <span className="text-xs font-medium hidden sm:inline">{s.title}</span>
                </div>
                {i < steps.length - 1 && (
                  <div className={`flex-1 h-px ${step > s.num ? 'bg-[#50FA7B]' : tc.isDark ? 'bg-white/10' : 'bg-gray-200'}`} />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Step Content */}
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <p className={`${tc.textMuted} text-sm mb-4`}>{t.step1Desc}</p>
                <div className="space-y-4">
                  <div>
                    <label className={`${tc.textSecondary} text-sm font-medium mb-1.5 block`}>{t.phoneLabel}</label>
                    <div className="relative">
                      <Phone size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${tc.textFaint}`} />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={t.phonePlaceholder}
                        className={`w-full pl-10 pr-4 py-3 ${tc.inputClasses}`}
                      />
                    </div>
                  </div>
                  <GradientButton onClick={handleSendCode} disabled={!phone.trim() || loading}>
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                        />
                        {translations[language].common.loading}
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        {t.sendCode}
                        <ChevronRight size={16} />
                      </span>
                    )}
                  </GradientButton>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <p className={`${tc.textMuted} text-sm mb-4`}>{t.step2Desc}</p>
                <div className="space-y-4">
                  <div>
                    <label className={`${tc.textSecondary} text-sm font-medium mb-1.5 block`}>{t.otpLabel}</label>
                    <div className="relative">
                      <Shield size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${tc.textFaint}`} />
                      <input
                        type="text"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder={t.otpPlaceholder}
                        maxLength={5}
                        className={`w-full pl-10 pr-4 py-3 ${tc.inputClasses} tracking-[0.5em] text-center text-lg`}
                      />
                    </div>
                  </div>
                  <GradientButton onClick={handleVerifyOtp} disabled={!otp.trim() || loading}>
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                        />
                        {translations[language].common.loading}
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        {t.verifyCode}
                        <ChevronRight size={16} />
                      </span>
                    )}
                  </GradientButton>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <p className={`${tc.textMuted} text-sm mb-4`}>{t.step3Desc}</p>
                <div className="space-y-4">
                  <div>
                    <label className={`${tc.textSecondary} text-sm font-medium mb-1.5 block`}>{t.passwordLabel}</label>
                    <div className="relative">
                      <Lock size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${tc.textFaint}`} />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={t.passwordPlaceholder}
                        className={`w-full pl-10 pr-4 py-3 ${tc.inputClasses}`}
                      />
                    </div>
                  </div>
                  <GradientButton onClick={handlePassword} disabled={!password.trim() || loading}>
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                        />
                        {translations[language].common.loading}
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        {t.submitPassword}
                        <ChevronRight size={16} />
                      </span>
                    )}
                  </GradientButton>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error */}
          {error && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-[#FF5555] text-sm mt-3 text-center"
            >
              {error}
            </motion.p>
          )}

          {/* Success */}
          {success && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center mt-4"
            >
              <CheckCircle size={40} className="text-[#50FA7B] mb-2" />
              <p className="text-[#50FA7B] font-medium">{t.loginSuccess}</p>
            </motion.div>
          )}

          {/* Hint for demo */}
          <p className={`${tc.textSubtle} text-xs mt-4 text-center`}>
            Demo: Enter any phone, use code &quot;12345&quot;
          </p>
        </GlassCard>
      </motion.div>
    </motion.div>
  );
}
