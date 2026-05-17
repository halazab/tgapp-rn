'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Account {
  phoneNumber: string;
  firstName?: string;
  lastName?: string;
  isAuthorized: boolean;
  lastActive?: Date;
}

interface AccountsState {
  accounts: Account[];
  setAccounts: (accounts: Account[]) => void;
  addAccount: (account: Account) => void;
  removeAccount: (phoneNumber: string) => void;
  updateAccount: (phoneNumber: string, updates: Partial<Account>) => void;
  getAuthorizedAccounts: () => Account[];
}

export const useAccountsStore = create<AccountsState>()(
  persist(
    (set, get) => ({
      accounts: [],
      setAccounts: (accounts) => set({ accounts }),
      addAccount: (account) =>
        set((state) => {
          const existing = state.accounts.findIndex(
            (a) => a.phoneNumber === account.phoneNumber
          );
          if (existing >= 0) {
            const updated = [...state.accounts];
            updated[existing] = account;
            return { accounts: updated };
          }
          return { accounts: [...state.accounts, account] };
        }),
      removeAccount: (phoneNumber) =>
        set((state) => ({
          accounts: state.accounts.filter(
            (a) => a.phoneNumber !== phoneNumber
          ),
        })),
      updateAccount: (phoneNumber, updates) =>
        set((state) => ({
          accounts: state.accounts.map((a) =>
            a.phoneNumber === phoneNumber ? { ...a, ...updates } : a
          ),
        })),
      getAuthorizedAccounts: () =>
        get().accounts.filter((a) => a.isAuthorized),
    }),
    {
      name: 'zebra-tg-accounts',
    }
  )
);
