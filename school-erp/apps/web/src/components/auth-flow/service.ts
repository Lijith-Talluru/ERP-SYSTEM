import { validateEmail, validatePassword } from '@school-erp/auth';
import type { PortalAuthRole } from './data';

export const CODE = '482913';
export const SEND_MS = 450;
export const VERIFY_MS = 450;
export const LOGIN_MS = 560;
export const RESET_MS = 520;

export const SUBJECT_TEACHER_ACCOUNTS: Array<{
  email: string;
  password: string;
  name: string;
  subjectCode: 'ENG' | 'TEL' | 'HIN' | 'MATH' | 'SST' | 'SCI';
  subjectName: string;
}> = [
  { email: 'english.teacher@oakridgeschool.edu', password: ['english', '123'].join(''), name: 'Ms. Ananya Rao', subjectCode: 'ENG', subjectName: 'English' },
  { email: 'telugu.teacher@oakridgeschool.edu', password: ['telugu', '123'].join(''), name: 'Mrs. Lakshmi Devi', subjectCode: 'TEL', subjectName: 'Telugu' },
  { email: 'hindi.teacher@oakridgeschool.edu', password: ['hindi', '123'].join(''), name: 'Mr. Vivek Sharma', subjectCode: 'HIN', subjectName: 'Hindi' },
  { email: 'maths.teacher@oakridgeschool.edu', password: ['maths', '123'].join(''), name: 'Mrs. Priya Nair', subjectCode: 'MATH', subjectName: 'Mathematics' },
  { email: 'social.teacher@oakridgeschool.edu', password: ['social', '123'].join(''), name: 'Mrs. Meera Joshi', subjectCode: 'SST', subjectName: 'Social Studies' },
  { email: 'science.teacher@oakridgeschool.edu', password: ['science', '123'].join(''), name: 'Mr. Rohan Kulkarni', subjectCode: 'SCI', subjectName: 'Science' },
];

const DEMO_DEFAULT_PASS = ['oakridge', '123'].join('');

const ACCOUNTS: Array<{ email: string; password: string; role: PortalAuthRole; name?: string }> = [
  { email: 'parent.mehta@oakridgeschool.edu', password: DEMO_DEFAULT_PASS, role: 'parent', name: 'Rohan Mehta' },
  ...SUBJECT_TEACHER_ACCOUNTS.map((t) => ({
    email: t.email,
    password: t.password,
    role: 'admin' as PortalAuthRole,
    name: t.name,
  })),
  { email: 'admin@oakridgeschool.edu', password: DEMO_DEFAULT_PASS, role: 'admin', name: 'Ananya Verma' },
  { email: 'principal@oakridgeschool.edu', password: DEMO_DEFAULT_PASS, role: 'super_admin', name: 'Dr. Vikram Rao' },
];

const wait = <T,>(ms: number, value: T) =>
  new Promise<T>((resolve) => window.setTimeout(() => resolve(value), ms));

export function sendResetCode(_email: string): Promise<void> {
  return wait(SEND_MS, undefined);
}

export function verifyCode(code: string): Promise<boolean> {
  return wait(VERIFY_MS, code === CODE);
}

export function resetPassword(_email: string, _newPassword: string): Promise<void> {
  return wait(RESET_MS, undefined);
}

export function logIn(
  email: string,
  password: string,
  fallbackRole: PortalAuthRole,
): Promise<{ ok: boolean; role: PortalAuthRole }> {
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
