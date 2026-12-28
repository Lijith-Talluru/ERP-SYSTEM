'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import gsap from 'gsap';
import { validateEmail, validatePassword } from '@school-erp/auth';
import { PERSONA_BY_ROLE, ROLE_CONFIGS, type PortalAuthRole } from './data';
import { logIn, resetPassword, sendResetCode, SUBJECT_TEACHER_ACCOUNTS, verifyCode } from './service';
import { enterPage, placePanel, shake, slidePanel, takeover } from './choreography';
import type { OtpTwofoldHandle } from './otp-twofold/OtpTwofold';

export type PortalMode = 'parent' | 'admin';
export type ParentSubRole = 'parent' | 'teacher';
export type AdminSubRole = 'admin' | 'super_admin';
export type ForgotStep = 'none' | 'email' | 'otp' | 'reset';
export type FieldId =
  | 'parent-email'
  | 'parent-password'
  | 'admin-email'
  | 'admin-password'
  | 'forgot-email'
  | 'new-password'
  | 'confirm-password';
export type Finale = null | 'parent' | 'admin';

export interface AccountResult {
  name: string;
  email: string;
  username: string;
  role: PortalAuthRole;
  idCode: string;
  extraOption: string;
  photo: string | null;
}

export function usePortalAuthFlow({
  particles,
  onAccount,
}: {
  particles: boolean;
  onAccount?: (a: AccountResult, via: 'login') => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const otpRef = useRef<OtpTwofoldHandle>(null);
  const reduce = useReducedMotion() ?? false;

  const [mode, setModeS] = useState<PortalMode>('parent');
  const [parentRole, setParentRole] = useState<ParentSubRole>('parent');
  const [adminRole, setAdminRole] = useState<AdminSubRole>('admin');
  const [forgotStep, setForgotStep] = useState<ForgotStep>('none');

  const initialDemoPass = process.env.NODE_ENV === 'production' ? '' : ['oakridge', '123'].join('');
  const [parentEmail, setParentEmail] = useState(ROLE_CONFIGS.parent.demoEmail);
  const [parentPassword, setParentPassword] = useState(initialDemoPass);
  const [adminEmail, setAdminEmail] = useState(ROLE_CONFIGS.admin.demoEmail);
  const [adminPassword, setAdminPassword] = useState(initialDemoPass);

  const [forgotEmail, setForgotEmail] = useState(ROLE_CONFIGS.parent.demoEmail);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [rememberOption, setRememberOption] = useState(true);
  const [loginStatus, setLoginStatus] = useState<'idle' | 'loading' | 'wrong' | 'ok'>('idle');
  const [forgotBusy, setForgotBusy] = useState(false);
  const [toast, setToast] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<FieldId, string>>>({});
  const [focus, setFocusS] = useState<FieldId | null>(null);
  const [finale, setFinale] = useState<Finale>(null);
  const [leaving, setLeaving] = useState(false);
  const [announce, setAnnounce] = useState('');

  const activeRole: PortalAuthRole = mode === 'parent' ? parentRole : adminRole;

  const v = useRef({
    mode: 'parent' as PortalMode,
    parentRole: 'parent' as ParentSubRole,
    adminRole: 'admin' as AdminSubRole,
    parentEmail: ROLE_CONFIGS.parent.demoEmail,
    parentPassword: initialDemoPass,
    adminEmail: ROLE_CONFIGS.admin.demoEmail,
    adminPassword: initialDemoPass,
    forgotEmail: ROLE_CONFIGS.parent.demoEmail,
    newPassword: '',
    confirmPassword: '',
    busy: false,
    finale: null as Finale,
    loginWrong: false,
  });

  const live = useRef(new Set<gsap.core.Animation>());
  const cb = useRef({ onAccount });
  cb.current = { onAccount };

  const track = <T extends gsap.core.Animation>(a: T) => {
    live.current.add(a);
    a.eventCallback('onComplete', () => live.current.delete(a));
    return a;
  };

  const root = () => rootRef.current;
  const setFocus = (f: FieldId | null) => setFocusS(f);
  const clearError = (k: FieldId) => setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e));

  const fail = (k: FieldId, msg: string, target: string) => {
    setErrors((e) => ({ ...e, [k]: msg }));
    const el = root()?.querySelector<HTMLElement>(target);
    if (el) track(shake(el, reduce));
    setAnnounce(msg);
  };

  useEffect(() => {
    const r = root();
    if (!r) return;
    placePanel(r, 'login');
    const tl = track(enterPage(r, reduce));
    return () => void tl.kill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(
    () => () => {
      live.current.forEach((a) => a.kill());
    },
    [],
  );

  function toggleMode(to?: PortalMode) {
    const next: PortalMode = to ?? (v.current.mode === 'parent' ? 'admin' : 'parent');
    if (next === v.current.mode || v.current.finale) return;
    v.current.mode = next;
    setModeS(next);
    setForgotStep('none');
    setFocus(null);
    setErrors({});
    setToast(false);
    setLoginStatus('idle');
    v.current.loginWrong = false;
    const r = root();
    if (r) track(slidePanel(r, next === 'admin' ? 'signup' : 'login', reduce));
    setAnnounce(next === 'admin' ? 'Admin and Super Admin Login' : 'Parent Login');
  }

  function switchParentRole(next: ParentSubRole) {
    if (next === parentRole) return;
    v.current.parentRole = next;
    setParentRole(next);
    const demo = ROLE_CONFIGS[next].demoEmail;
    v.current.parentEmail = demo;
    setParentEmail(demo);
    setErrors({});
    setLoginStatus('idle');
    v.current.loginWrong = false;
  }

  function selectSubjectTeacher(email: string, password: string) {
    v.current.adminRole = 'admin';
    setAdminRole('admin');
    v.current.adminEmail = email;
    setAdminEmail(email);
    v.current.adminPassword = password;
    setAdminPassword(password);
    setErrors({});
    setLoginStatus('idle');
    v.current.loginWrong = false;
  }
  function switchAdminRole(next: AdminSubRole) {
    if (next === adminRole) return;
    v.current.adminRole = next;
    setAdminRole(next);
    const demo = ROLE_CONFIGS[next].demoEmail;
    v.current.adminEmail = demo;
    setAdminEmail(demo);
    v.current.adminPassword = initialDemoPass;
    setAdminPassword(initialDemoPass);
    setErrors({});
    setLoginStatus('idle');
    v.current.loginWrong = false;
  }

  function openForgotPassword() {
    const currentEmail = mode === 'parent' ? v.current.parentEmail : v.current.adminEmail;
    v.current.forgotEmail = currentEmail;
    setForgotEmail(currentEmail);
    setNewPassword('');
    setConfirmPassword('');
    v.current.newPassword = '';
    v.current.confirmPassword = '';
    setErrors({});
    setForgotStep('email');
    setFocus('forgot-email');
  }

  function cancelForgotPassword() {
    otpRef.current?.reset();
    setForgotStep('none');
    setToast(false);
    setErrors({});
    setFocus(null);
  }

  function setValue(field: FieldId, value: string) {
    switch (field) {
      case 'parent-email':
        v.current.parentEmail = value;
        setParentEmail(value);
        clearError('parent-email');
        break;
      case 'parent-password':
        v.current.parentPassword = value;
        setParentPassword(value);
        clearError('parent-password');
        if (v.current.loginWrong) {
          v.current.loginWrong = false;
          setLoginStatus('idle');
        }
        break;
      case 'admin-email':
        v.current.adminEmail = value;
        setAdminEmail(value);
        clearError('admin-email');
        break;
      case 'admin-password':
        v.current.adminPassword = value;
        setAdminPassword(value);
        clearError('admin-password');
        if (v.current.loginWrong) {
          v.current.loginWrong = false;
          setLoginStatus('idle');
        }
        break;
      case 'forgot-email':
        v.current.forgotEmail = value;
        setForgotEmail(value);
        clearError('forgot-email');
        break;
      case 'new-password':
        v.current.newPassword = value;
        setNewPassword(value);
        clearError('new-password');
        break;
      case 'confirm-password':
        v.current.confirmPassword = value;
        setConfirmPassword(value);
        clearError('confirm-password');
        break;
    }
  }

  function submitLogin() {
    if (v.current.busy || v.current.finale) return;
    const isParent = v.current.mode === 'parent';
    const emailVal = isParent ? v.current.parentEmail : v.current.adminEmail;
    const passVal = isParent ? v.current.parentPassword : v.current.adminPassword;
    const emailField: FieldId = isParent ? 'parent-email' : 'admin-email';
    const passField: FieldId = isParent ? 'parent-password' : 'admin-password';

    const emailErr = validateEmail(emailVal);
    if (emailErr) {
      return fail(emailField, 'Enter a valid school email', `[data-part="field-${emailField}"]`);
    }
    if (!passVal) {
      return fail(passField, 'Enter your password', `[data-part="field-${passField}"]`);
    }

    v.current.busy = true;
    setLoginStatus('loading');
    const fallbackRole: PortalAuthRole = isParent ? 'parent' : v.current.adminRole;

    logIn(emailVal, passVal, fallbackRole).then(({ ok, role: authedRole }) => {
      v.current.busy = false;
      if (!ok) {
        v.current.loginWrong = true;
        setLoginStatus('wrong');
        const el = root()?.querySelector<HTMLElement>(`[data-part="field-${passField}"]`);
        if (el) track(shake(el, reduce));
        setAnnounce('Incorrect password');
        return;
      }
      const matchedTeacher = SUBJECT_TEACHER_ACCOUNTS.find(
        (t) => t.email.toLowerCase() === emailVal.trim().toLowerCase()
      );
      const persona = matchedTeacher
        ? {
            name: matchedTeacher.name,
            email: matchedTeacher.email,
            username: matchedTeacher.email.split('@')[0],
            idCode: `OAK-${matchedTeacher.subjectCode}`,
            extra: matchedTeacher.subjectName,
          }
        : PERSONA_BY_ROLE[authedRole];
      if (authedRole === 'admin' || authedRole === 'super_admin') {
        v.current.adminRole = authedRole;
        setAdminRole(authedRole);
      } else {
        v.current.parentRole = 'parent';
        setParentRole('parent');
      }
      setLoginStatus('ok');
      const fin: Finale = isParent ? 'parent' : 'admin';
      v.current.finale = fin;
      setFinale(fin);
      setFocus(null);

      const r = root();
      if (r) track(takeover(r, isParent ? 'login' : 'signup', particles, reduce));
      setAnnounce(`Welcome back, ${persona.name}`);

      window.setTimeout(() => {
        setLeaving(true);
        window.setTimeout(() => {
          cb.current.onAccount?.(
            {
              name: persona.name,
              email: emailVal.trim(),
              username: persona.username,
              role: authedRole,
              idCode: persona.idCode,
              extraOption: persona.extra,
              photo: '/student-avatar.jpg',
            },
            'login',
          );
        }, 280);
      }, 1150);
    });
  }

  function submitForgotEmail() {
    if (forgotBusy) return;
    const err = validateEmail(v.current.forgotEmail);
    if (err) {
      return fail('forgot-email', 'Enter your registered email', '[data-part="field-forgot-email"]');
    }
    setForgotBusy(true);
    sendResetCode(v.current.forgotEmail).then(() => {
      setForgotBusy(false);
      setForgotStep('otp');
      setFocus(null);
      window.setTimeout(() => {
        setToast(true);
        otpRef.current?.focus();
      }, 400);
      setAnnounce('Verification code sent');
    });
  }

  function submitNewPassword() {
    if (forgotBusy) return;
    const passErr = validatePassword(v.current.newPassword, true);
    if (passErr) {
      return fail('new-password', passErr, '[data-part="field-new-password"]');
    }
    if (v.current.newPassword !== v.current.confirmPassword) {
      return fail('confirm-password', 'Passwords do not match', '[data-part="field-confirm-password"]');
    }
    setForgotBusy(true);
    resetPassword(v.current.forgotEmail, v.current.newPassword).then(() => {
      setForgotBusy(false);
      if (mode === 'parent') {
        v.current.parentPassword = v.current.newPassword;
        setParentPassword(v.current.newPassword);
      } else {
        v.current.adminPassword = v.current.newPassword;
        setAdminPassword(v.current.newPassword);
      }
      setForgotStep('none');
      setToast(false);
      setAnnounce('Password updated. You can now log in.');
    });
  }

  function next() {
    if (forgotStep === 'email') return submitForgotEmail();
    if (forgotStep === 'otp') return otpRef.current?.submit();
    if (forgotStep === 'reset') return submitNewPassword();
    return submitLogin();
  }

  return {
    rootRef,
    otpRef,
    mode,
    parentRole,
    adminRole,
    activeRole,
    forgotStep,
    parentEmail,
    parentPassword,
    adminEmail,
    adminPassword,
    forgotEmail,
    newPassword,
    confirmPassword,
    showPassword,
    rememberOption,
    setRememberOption,
    loginStatus,
    forgotBusy,
    toast,
    setToast,
    errors,
    focus,
    finale,
    leaving,
    announce,
    setFocus,
    setValue,
    toggleMode,
    switchParentRole,
    selectSubjectTeacher,
    switchAdminRole,
    openForgotPassword,
    cancelForgotPassword,
    setForgotStep,
    verifyCodeCheck: verifyCode,
    sendResetCode,
    next,
    toggleShowPassword: () => setShowPassword((s) => !s),
  };
}

export type PortalAuthFlow = ReturnType<typeof usePortalAuthFlow>;
