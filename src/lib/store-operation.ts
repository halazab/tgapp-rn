'use client';

import { create } from 'zustand';
import { TelegramMember } from './telegram';

export type OperationStatus = 'idle' | 'running' | 'paused' | 'completed' | 'failed';

export interface Operation {
  sourceGroup: string;
  targetGroup: string;
  totalMembers: number;
  addedCount: number;
  failedCount: number;
  skippedCount: number;
  status: OperationStatus;
  logs: string[];
  scrapedMembers: TelegramMember[];
  currentAccount: string;
  currentMemberIndex: number;
}

interface OperationState {
  operation: Operation;
  isScraping: boolean;
  scrapedMembers: TelegramMember[];
  scrapeSource: string;
  startScraping: (sourceGroup: string) => void;
  finishScraping: (members: TelegramMember[]) => void;
  setScraping: (val: boolean) => void;
  startAdding: (targetGroup: string, accountPhone: string) => void;
  updateProgress: (added: number, failed: number, skipped: number, currentIndex: number) => void;
  addLog: (log: string) => void;
  stopProcess: () => void;
  resumeProcess: () => void;
  resetOperation: () => void;
  completeOperation: () => void;
  failOperation: () => void;
}

const defaultOperation: Operation = {
  sourceGroup: '',
  targetGroup: '',
  totalMembers: 0,
  addedCount: 0,
  failedCount: 0,
  skippedCount: 0,
  status: 'idle',
  logs: [],
  scrapedMembers: [],
  currentAccount: '',
  currentMemberIndex: 0,
};

export const useOperationStore = create<OperationState>()((set) => ({
  operation: { ...defaultOperation },
  isScraping: false,
  scrapedMembers: [],
  scrapeSource: '',
  startScraping: (sourceGroup) =>
    set((state) => ({
      isScraping: true,
      scrapeSource: sourceGroup,
      operation: { ...state.operation, sourceGroup, status: 'running', logs: [`Started scraping from ${sourceGroup}`] },
    })),
  finishScraping: (members) =>
    set((state) => ({
      isScraping: false,
      scrapedMembers: members,
      operation: {
        ...state.operation,
        totalMembers: members.length,
        scrapedMembers: members,
        status: 'idle',
        logs: [...state.operation.logs, `Scraping completed. Found ${members.length} members.`],
      },
    })),
  setScraping: (val) => set({ isScraping: val }),
  startAdding: (targetGroup, accountPhone) =>
    set((state) => ({
      operation: {
        ...state.operation,
        targetGroup,
        currentAccount: accountPhone,
        status: 'running',
        addedCount: 0,
        failedCount: 0,
        skippedCount: 0,
        currentMemberIndex: 0,
        logs: [
          ...state.operation.logs,
          `Started adding members to ${targetGroup} using ${accountPhone}`,
        ],
      },
    })),
  updateProgress: (added, failed, skipped, currentIndex) =>
    set((state) => ({
      operation: {
        ...state.operation,
        addedCount: added,
        failedCount: failed,
        skippedCount: skipped,
        currentMemberIndex: currentIndex,
      },
    })),
  addLog: (log) =>
    set((state) => ({
      operation: {
        ...state.operation,
        logs: [...state.operation.logs, log],
      },
    })),
  stopProcess: () =>
    set((state) => ({
      operation: { ...state.operation, status: 'paused' },
    })),
  resumeProcess: () =>
    set((state) => ({
      operation: { ...state.operation, status: 'running' },
    })),
  resetOperation: () =>
    set({
      operation: { ...defaultOperation },
      scrapedMembers: [],
      scrapeSource: '',
      isScraping: false,
    }),
  completeOperation: () =>
    set((state) => ({
      operation: { ...state.operation, status: 'completed' },
    })),
  failOperation: () =>
    set((state) => ({
      operation: { ...state.operation, status: 'failed' },
    })),
}));
