import type { AuthRole } from '@school-erp/auth';

export type PortalAuthRole = Extract<AuthRole, 'parent' | 'teacher' | 'admin' | 'super_admin'>;

export const BRAND = {
  name: 'Oakridge ERP',
  fullName: 'Oakridge School ERP',
  tagline: 'Unified campus intelligence for families & leadership.',
  domain: 'oakridgeschool.edu',
  members: '3,420+',
  stats: [
    { value: '94.6%', label: 'avg attendance' },
    { value: '100%', label: 'AI parent sync' },
    { value: '3', label: 'secure portals' },
  ],
};

export interface RoleConfig {
  id: PortalAuthRole;
  label: string;
  shortLabel: string;
  badge: string;
  demoEmail: string;
  idLabel: string;
  defaultId: string;
  extraLabel: string;
  extraValue: string;
  loginSubtitle: string;
  loginOptionLabel: string;
  ssoLabel: string;
  panelHeadline: [string, string];
  panelChip: string;
}

export const ROLE_CONFIGS: Record<PortalAuthRole, RoleConfig> = {
  parent: {
    id: 'parent',
    label: 'Parent',
    shortLabel: 'Parent',
    badge: 'Parent · Guardian',
    demoEmail: 'parent.mehta@oakridgeschool.edu',
    idLabel: 'Ward roll no.',
    defaultId: 'SCH-10A-001',
    extraLabel: 'Ward',
    extraValue: 'Aarav Mehta (10-A)',
    loginSubtitle: 'Monitor ward attendance, results & AI-assisted concerns.',
    loginOptionLabel: 'Enable AI call follow-up alerts',
    ssoLabel: 'Quick SSO with Parent ID',
    panelHeadline: ['Stay synced with', 'your child’s progress.'],
    panelChip: 'Parent Portal · AI Call Sync',
  },
  teacher: {
    id: 'teacher',
    label: 'Teacher',
    shortLabel: 'Teacher',
    badge: 'Subject Teacher',
    demoEmail: 'english.teacher@oakridgeschool.edu',
    idLabel: 'Faculty ID',
    defaultId: 'OAK-TCH-ENG',
    extraLabel: 'Subject',
    extraValue: 'English · Class 10-A',
    loginSubtitle: 'Sign in with your subject teacher email to access assigned classes.',
    loginOptionLabel: 'Sync class & subject schedule',
    ssoLabel: 'Quick SSO with Faculty ID',
    panelHeadline: ['Subject & class', 'teaching workspace.'],
    panelChip: 'Teacher Portal · Assigned Classes',
  },
  admin: {
    id: 'admin',
    label: 'Admin (Teacher)',
    shortLabel: 'Admin',
    badge: 'Admin · Teacher Portal',
    demoEmail: 'admin@oakridgeschool.edu',
    idLabel: 'Faculty code',
    defaultId: 'OAK-TCH-01',
    extraLabel: 'Department',
    extraValue: 'Teacher & Class Workspace',
    loginSubtitle: 'Teacher Portal: manage assigned classes, marks, homework & leave requests.',
    loginOptionLabel: 'Sync teacher class schedule',
    ssoLabel: 'Quick SSO with Teacher Admin ID',
    panelHeadline: ['Teacher & class', 'workspace (Admin).'],
    panelChip: 'Admin · Teacher Portal',
  },
  super_admin: {
    id: 'super_admin',
    label: 'Principal',
    shortLabel: 'Principal',
    badge: 'Principal · Super Admin',
    demoEmail: 'principal@oakridgeschool.edu',
    idLabel: 'Campus code',
    defaultId: 'OAK-HQ-01',
    extraLabel: 'Designation',
    extraValue: 'Principal · School Head',
    loginSubtitle: 'Principal Portal: approve leaves, teacher attendance, publish results & manage school.',
    loginOptionLabel: 'Require 2FA hardware verification',
    ssoLabel: 'Quick SSO with Principal Key',
    panelHeadline: ['Principal command', '& school control.'],
    panelChip: 'Principal · Super Admin',
  },
};

export const PERSONA_BY_ROLE: Record<
  PortalAuthRole,
  { name: string; email: string; username: string; idCode: string; extra: string }
> = {
  parent: {
    name: 'Rohan Mehta',
    email: 'parent.mehta@oakridgeschool.edu',
    username: 'rohan.mehta',
    idCode: 'SCH-10A-001',
    extra: 'Aarav Mehta (10-A)',
  },
  teacher: {
    name: 'Ms. Ananya Rao',
    email: 'english.teacher@oakridgeschool.edu',
    username: 'english.teacher',
    idCode: 'OAK-TCH-ENG',
    extra: 'English',
  },
  admin: {
    name: 'Ananya Verma',
    email: 'admin@oakridgeschool.edu',
    username: 'admin.verma',
    idCode: 'OAK-BLR-01',
    extra: 'Operations & Approvals',
  },
  super_admin: {
    name: 'Dr. Vikram Rao',
    email: 'principal@oakridgeschool.edu',
    username: 'principal.rao',
    idCode: 'OAK-HQ-01',
    extra: 'Principal · Campus HQ',
  },
};

export const FACULTY_CHIPS = [
  { name: 'Rohan M.', handle: 'Parent', photo: '/auth-avatars/avatar-curly.webp' },
  { name: 'Priya N.', handle: 'Admin', photo: '/auth-avatars/avatar-glasses.webp' },
  { name: 'Zara K.', handle: 'Faculty', photo: '/auth-avatars/avatar-hijab.webp' },
  { name: 'Meera S.', handle: 'Parent', photo: '/auth-avatars/avatar-bun.webp' },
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
  { id: 'faculty', src: '/login-briefcase.jpg', title: 'Admin & Staff Console', by: 2, metric: 'Instant' },
  { id: 'parent', src: '/student-avatar.jpg', title: 'Parent AI Call Sync', by: 3, metric: '24/7' },
];
