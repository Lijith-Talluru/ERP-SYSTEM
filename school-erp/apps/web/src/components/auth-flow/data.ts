import type { AuthRole } from '@school-erp/auth';

export const BRAND = {
  name: 'Oakridge ERP',
  fullName: 'Oakridge School ERP',
  tagline: 'Unified campus intelligence for every role.',
  domain: 'oakridgeschool.edu',
  members: '3,420+',
  stats: [
    { value: '94.6%', label: 'avg attendance' },
    { value: '100%', label: 'AI parent sync' },
    { value: '4', label: 'role portals' },
  ],
};

export interface RoleConfig {
  id: AuthRole;
  label: string;
  shortLabel: string;
  badge: string;
  demoEmail: string;
  idLabel: string;
  defaultId: string;
  extraLabel: string;
  extraOptions: string[];
  loginSubtitle: string;
  loginOptionLabel: string;
  ssoLabel: string;
  panelHeadline: [string, string];
  panelChip: string;
}

export const ROLE_CONFIGS: Record<AuthRole, RoleConfig> = {
  student: {
    id: 'student',
    label: 'Student',
    shortLabel: 'Student',
    badge: 'Student · 10-A',
    demoEmail: 'aarav.10a@oakridgeschool.edu',
    idLabel: 'Roll number',
    defaultId: 'SCH-10A-001',
    extraLabel: 'Grade & section',
    extraOptions: ['Grade 10-A', 'Grade 10-B', 'Grade 9-A', 'Grade 11-Sci', 'Grade 12-Com'],
    loginSubtitle: 'Check live attendance, test results & apply for leave.',
    loginOptionLabel: 'Keep student session active',
    ssoLabel: 'Quick SSO with Student ID',
    panelHeadline: ['Track attendance &', 'exam results live.'],
    panelChip: 'Student Portal · Live Sync',
  },
  parent: {
    id: 'parent',
    label: 'Parent',
    shortLabel: 'Parent',
    badge: 'Parent · Guardian',
    demoEmail: 'parent.mehta@oakridgeschool.edu',
    idLabel: 'Ward roll no.',
    defaultId: 'SCH-10A-001',
    extraLabel: 'Relationship',
    extraOptions: ['Mother', 'Father', 'Legal Guardian'],
    loginSubtitle: 'Monitor ward progress, leaves & raise AI-assisted concerns.',
    loginOptionLabel: 'Enable AI call follow-up alerts',
    ssoLabel: 'Quick SSO with Parent ID',
    panelHeadline: ['Stay synced with', 'AI parent alerts.'],
    panelChip: 'Parent Portal · AI Call Sync',
  },
  teacher: {
    id: 'teacher',
    label: 'Teacher',
    shortLabel: 'Teacher',
    badge: 'Faculty & Admin',
    demoEmail: 'priya.nair@oakridgeschool.edu',
    idLabel: 'School code',
    defaultId: 'OAK-BLR-01',
    extraLabel: 'Department',
    extraOptions: ['Mathematics', 'Science', 'English', 'Computer Science', 'Administration'],
    loginSubtitle: 'Upload attendance & marks, approve leaves & reply to parents.',
    loginOptionLabel: 'Sync gradebook & attendance batch',
    ssoLabel: 'Quick SSO with Faculty ID',
    panelHeadline: ['Manage classes,', 'marks & approvals.'],
    panelChip: 'Admin / Teacher Console',
  },
  super_admin: {
    id: 'super_admin',
    label: 'Super Admin',
    shortLabel: 'Super Admin',
    badge: 'Super Admin',
    demoEmail: 'principal@oakridgeschool.edu',
    idLabel: 'Campus code',
    defaultId: 'OAK-HQ-01',
    extraLabel: 'Designation',
    extraOptions: ['Principal', 'Vice Principal', 'Director', 'Trust Admin'],
    loginSubtitle: 'Oversee fees, timetables, staff, campuses & analytics.',
    loginOptionLabel: 'Require 2FA hardware verification',
    ssoLabel: 'Quick SSO with Principal Key',
    panelHeadline: ['Multi-campus', 'command & control.'],
    panelChip: 'Super Admin · HQ Control',
  },
};

export const ROLE_ORDER: AuthRole[] = ['student', 'parent', 'teacher', 'super_admin'];

export const PERSONA_BY_ROLE: Record<
  AuthRole,
  { name: string; email: string; username: string; idCode: string; extra: string }
> = {
  student: {
    name: 'Aarav Mehta',
    email: 'aarav.10a@oakridgeschool.edu',
    username: 'aarav.10a',
    idCode: 'SCH-10A-001',
    extra: 'Grade 10-A',
  },
  parent: {
    name: 'Rohan Mehta',
    email: 'parent.mehta@oakridgeschool.edu',
    username: 'rohan.mehta',
    idCode: 'SCH-10A-001',
    extra: 'Father',
  },
  teacher: {
    name: 'Priya Nair',
    email: 'priya.nair@oakridgeschool.edu',
    username: 'priya.nair',
    idCode: 'OAK-BLR-01',
    extra: 'Mathematics',
  },
  super_admin: {
    name: 'Dr. Vikram Rao',
    email: 'principal@oakridgeschool.edu',
    username: 'principal.rao',
    idCode: 'OAK-HQ-01',
    extra: 'Principal',
  },
};

export interface Avatar {
  id: string;
  src: string;
  label: string;
}

export const AVATARS: Avatar[] = [
  { id: 'curly', src: '/auth-avatars/avatar-curly.webp', label: 'Curly hair' },
  { id: 'glasses', src: '/auth-avatars/avatar-glasses.webp', label: 'Glasses' },
  { id: 'hijab', src: '/auth-avatars/avatar-hijab.webp', label: 'Hijab' },
  { id: 'headphones', src: '/auth-avatars/avatar-headphones.webp', label: 'Headphones' },
  { id: 'grey', src: '/auth-avatars/avatar-grey.webp', label: 'Grey hair' },
  { id: 'bun', src: '/auth-avatars/avatar-bun.webp', label: 'Hair bun' },
];

export const FACULTY_CHIPS = [
  { name: 'Aarav M.', handle: 'Grade 10A', photo: '/student-avatar.jpg' },
  { name: 'Priya N.', handle: 'Math Dept', photo: '/auth-avatars/avatar-glasses.webp' },
  { name: 'Zara K.', handle: 'Science', photo: '/auth-avatars/avatar-hijab.webp' },
  { name: 'Kabir S.', handle: 'Grade 10B', photo: '/auth-avatars/avatar-headphones.webp' },
  { name: 'Dr. Rao', handle: 'Principal', photo: '/auth-avatars/avatar-grey.webp' },
];

export interface ErpHighlightCard {
  id: string;
  src: string;
  title: string;
  by: number;
  metric: string;
}

export const ERP_CARDS: ErpHighlightCard[] = [
  { id: 'campus', src: '/campus-hero.jpg', title: 'Oakridge Bengaluru Campus', by: 4, metric: '94.6%' },
  { id: 'attendance', src: '/login-scene.jpg', title: 'Live Attendance Tracking', by: 0, metric: 'Real-time' },
  { id: 'analytics', src: '/login-rocket.jpg', title: 'Test Results & Radar', by: 1, metric: 'Grade 10A' },
  { id: 'faculty', src: '/login-briefcase.jpg', title: 'Teacher & Admin Console', by: 2, metric: 'Instant' },
  { id: 'student', src: '/student-avatar.jpg', title: 'Parent AI Call Sync', by: 3, metric: '24/7' },
];
