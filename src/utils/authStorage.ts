export type AuthProviderType = 'mobile' | 'google';

export interface UserAccount {
  id: string;
  name: string;
  phone?: string; // 10-digit Indian number without +91
  email?: string;
  location?: string;
  provider: AuthProviderType;
  phoneVerified: boolean;
  passwordHash?: string;
  passwordSalt?: string;
  createdAt: string;
  lastLoginAt: string;
}

export interface AuthSession {
  userId: string;
  loggedInAt: string;
}

const USERS_KEY = 'fc_auth_users_v1';
const SESSION_KEY = 'fc_auth_session_v1';

export function validateIndianMobile(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return 'Please enter your 10-digit mobile number.';
  if (digits.length !== 10) {
    return 'Mobile number must be exactly 10 digits.';
  }
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return 'Enter a valid Indian mobile number starting with 6, 7, 8, or 9.';
  }
  return null;
}

export function cleanMobileDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits.slice(0, 10);
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Please enter a password.';
  if (password.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  return null;
}

export function generateSalt(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const arr = new Uint8Array(12);
    crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (
    typeof crypto !== 'undefined' &&
    crypto.subtle &&
    typeof TextEncoder !== 'undefined'
  ) {
    const bytes = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, '0')
    ).join('');
  }
  // Deterministic fallback if SubtleCrypto is unavailable (e.g., non-HTTPS local IP)
  let h1 = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h1 ^= input.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193);
  }
  return `fb_${(h1 >>> 0).toString(16)}`;
}

export function generateSixDigitOtp(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return String(100000 + (arr[0] % 900000));
  }
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function loadUsers(): UserAccount[] {
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as UserAccount[];
  } catch {
    return [];
  }
}

export function saveUsers(users: UserAccount[]): void {
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore quota error
  }
}

export function loadSession(): AuthSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession | null): void {
  try {
    if (!session) {
      window.localStorage.removeItem(SESSION_KEY);
    } else {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // ignore
  }
}

export function maskPhone(phone?: string): string {
  if (!phone || phone.length < 10) return phone ?? '';
  return `+91 ${phone.slice(0, 2)}••••${phone.slice(-4)}`;
}
