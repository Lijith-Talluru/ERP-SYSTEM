import { validateEmail, validatePassword, type AuthRole } from '@school-erp/auth';

export const CODE = '482913';
export const CHECK_MS = 380;
export const SEND_MS = 550;
export const VERIFY_MS = 520;
export const LOGIN_MS = 640;
export const CREATE_MS = 640;
export const UPLOAD_MS = 1200;

const TAKEN = new Set(['admin', 'principal', 'oakridge', 'support', 'teacher', 'student', 'root']);

const ACCOUNTS: Array<{ email: string; password: string; role: AuthRole }> = [
  { email: 'aarav.10a@oakridgeschool.edu', password: 'oakridge123', role: 'student' },
  { email: 'parent.mehta@oakridgeschool.edu', password: 'oakridge123', role: 'parent' },
  { email: 'priya.nair@oakridgeschool.edu', password: 'oakridge123', role: 'teacher' },
  { email: 'principal@oakridgeschool.edu', password: 'oakridge123', role: 'super_admin' },
];

const wait = <T,>(ms: number, value: T) =>
  new Promise<T>((resolve) => window.setTimeout(() => resolve(value), ms));

export const USERNAME_RULE = /^[a-z0-9](?:[a-z0-9._]{1,18}[a-z0-9])?$/;

export function checkUsername(username: string): Promise<'available' | 'taken'> {
  return wait(CHECK_MS, TAKEN.has(username.toLowerCase()) ? 'taken' : 'available');
}

export function suggestUsernames(name: string, wanted: string): string[] {
  const parts = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z\s]/g, '')
    .split(/\s+/)
    .filter(Boolean);
  const first = parts[0] ?? (wanted || 'student');
  const last = parts[parts.length - 1] ?? '';
  const ideas = [
    last && first !== last ? `${first}.${last}` : `${first}.oak`,
    `${first}.10a`,
    last ? `${first}${last}.erp` : `${first}.erp`,
  ];
  return [...new Set(ideas)].filter((u) => !TAKEN.has(u) && USERNAME_RULE.test(u)).slice(0, 3);
}

export function sendCode(_email: string): Promise<void> {
  return wait(SEND_MS, undefined);
}

export function verifyCode(code: string): Promise<boolean> {
  return wait(VERIFY_MS, code === CODE);
}

export function logIn(
  email: string,
  password: string,
  fallbackRole: AuthRole,
): Promise<{ ok: boolean; role: AuthRole }> {
  const normalized = email.trim().toLowerCase();
  const matched = ACCOUNTS.find((a) => a.email === normalized && a.password === password);
  if (matched) {
    return wait(LOGIN_MS, { ok: true, role: matched.role });
  }
  const emailErr = validateEmail(email);
  const passErr = validatePassword(password, false);
  const ok = !emailErr && !passErr && password === 'oakridge123';
  return wait(LOGIN_MS, { ok, role: fallbackRole });
}

export function uploadAvatar(_image: string, onProgress: (p: number) => void): Promise<{ url: string }> {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const step = () => {
      const t = Math.min(1, (performance.now() - t0) / UPLOAD_MS);
      onProgress(1 - Math.pow(1 - t, 2.2));
      if (t < 1) requestAnimationFrame(step);
      else resolve({ url: '/student-avatar.jpg' });
    };
    onProgress(0);
    requestAnimationFrame(step);
  });
}

export function createAccount(_details: {
  name: string;
  email: string;
  username: string;
  role: AuthRole;
}): Promise<void> {
  return wait(CREATE_MS, undefined);
}
