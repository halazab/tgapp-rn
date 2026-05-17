const FIRST_NAMES = ['Abebe', 'Kebede', 'Alemu', 'Tigist', 'Meron', 'Yonas', 'Hana', 'Daniel', 'Selam', 'Biruk', 'Nardos', 'Elias', 'Sara', 'Mikiyas', 'Helen', 'Bereket', 'Tsehay', 'Solomon', 'Abigail', 'Natnael', 'Feven', 'Samuel', 'Ruth', 'Fikadu', 'Lidya', 'Dawit', 'Mekdes', 'Biniam', 'Hiwot', 'Yared'];
const LAST_NAMES = ['Gebre', 'Tadesse', 'Ayele', 'Bekele', 'Demeke', 'Hailu', 'Kassa', 'Mekonnen', 'Negash', 'Worku', 'Alemu', 'Assefa', 'Belay', 'Dinku', 'Fikre', 'Girma', 'Hunde', 'Jemal', 'Kebede', 'Lema'];

function randomName(): string {
  const first = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
  const last = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
  return `${first} ${last}`;
}

function randomUsername(name: string): string {
  const parts = name.toLowerCase().split(' ');
  const num = Math.floor(Math.random() * 999);
  return `${parts[0]}_${parts[1]}${num}`;
}

function randomUserId(): number {
  return Math.floor(Math.random() * 900000000) + 100000000;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface TelegramMember {
  userId: number;
  firstName: string;
  lastName: string;
  username: string;
}

export interface TelegramAccount {
  phoneNumber: string;
  firstName: string;
  lastName: string;
  isAuthorized: boolean;
  lastActive: Date;
}

const ACCOUNTS_KEY = 'zebra_tg_accounts';

function getStoredAccounts(): TelegramAccount[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(ACCOUNTS_KEY);
    if (!data) return [];
    const parsed = JSON.parse(data);
    return parsed.map((a: TelegramAccount) => ({
      ...a,
      lastActive: new Date(a.lastActive),
    }));
  } catch {
    return [];
  }
}

function saveAccounts(accounts: TelegramAccount[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

// Simulated pending verifications
const pendingVerifications: Map<string, { code: string; needsPassword: boolean }> = new Map();

export const telegramService = {
  async login(phone: string): Promise<{ status: string }> {
    await delay(1500);
    const code = '12345';
    const needsPassword = phone.endsWith('7');
    pendingVerifications.set(phone, { code, needsPassword });
    return { status: 'code_requested' };
  },

  async verifyOtp(phone: string, code: string): Promise<{ status: string }> {
    await delay(1200);
    const pending = pendingVerifications.get(phone);
    if (!pending) {
      return { status: 'error' };
    }
    if (pending.needsPassword) {
      return { status: 'password_required' };
    }
    // Successful login
    const account: TelegramAccount = {
      phoneNumber: phone,
      firstName: randomName().split(' ')[0],
      lastName: randomName().split(' ')[1],
      isAuthorized: true,
      lastActive: new Date(),
    };
    const accounts = getStoredAccounts();
    const existing = accounts.findIndex((a) => a.phoneNumber === phone);
    if (existing >= 0) {
      accounts[existing] = account;
    } else {
      accounts.push(account);
    }
    saveAccounts(accounts);
    pendingVerifications.delete(phone);
    return { status: 'authorized' };
  },

  async verifyPassword(phone: string, _password: string): Promise<{ status: string }> {
    await delay(1000);
    const account: TelegramAccount = {
      phoneNumber: phone,
      firstName: randomName().split(' ')[0],
      lastName: randomName().split(' ')[1],
      isAuthorized: true,
      lastActive: new Date(),
    };
    const accounts = getStoredAccounts();
    const existing = accounts.findIndex((a) => a.phoneNumber === phone);
    if (existing >= 0) {
      accounts[existing] = account;
    } else {
      accounts.push(account);
    }
    saveAccounts(accounts);
    pendingVerifications.delete(phone);
    return { status: 'authorized' };
  },

  async getChatMembers(_phone: string, groupId: string): Promise<TelegramMember[]> {
    const count = Math.floor(Math.random() * 80) + 20;
    const members: TelegramMember[] = [];
    for (let i = 0; i < count; i++) {
      const name = randomName();
      members.push({
        userId: randomUserId(),
        firstName: name.split(' ')[0],
        lastName: name.split(' ')[1],
        username: randomUsername(name),
      });
    }
    // Simulate progressive loading
    await delay(2000 + Math.random() * 2000);
    console.log(`Scraped ${count} members from ${groupId}`);
    return members;
  },

  async addChatMember(_phone: string, _targetGroupId: string, _userId: number): Promise<{ success: boolean; reason?: string }> {
    await delay(500 + Math.random() * 1500);
    const rand = Math.random();
    if (rand < 0.7) {
      return { success: true };
    } else if (rand < 0.85) {
      return { success: false, reason: 'USER_PRIVACY_RESTRICTED' };
    } else if (rand < 0.93) {
      return { success: false, reason: 'USER_ALREADY_MEMBER' };
    } else {
      return { success: false, reason: 'FLOOD_WAIT' };
    }
  },

  isAuthorized(phone: string): boolean {
    const accounts = getStoredAccounts();
    return accounts.some((a) => a.phoneNumber === phone && a.isAuthorized);
  },

  getAccounts(): TelegramAccount[] {
    return getStoredAccounts();
  },

  deleteAccount(phone: string): void {
    const accounts = getStoredAccounts().filter((a) => a.phoneNumber !== phone);
    saveAccounts(accounts);
  },
};
