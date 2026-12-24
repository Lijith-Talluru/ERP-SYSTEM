'use client';

import React, { useId, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  BellRing,
  BookOpenCheck,
  Briefcase,
  Building2,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
  PhoneCall,
  ShieldCheck,
  Smartphone,
  Sparkles,
  User,
} from 'lucide-react';
import {
  getDestinationForRole,
  hasValidationErrors,
  validateEmail,
  validateSignIn,
  validateSignUp,
  type AuthMode,
  type AuthRole,
  type FieldValidationErrors,
} from '@school-erp/auth';
import { useSchoolErp } from '@/lib/SchoolErpContext';
import { AbstractLogoMark } from '../ds/AbstractLogoMark';

const ROLE_GROUPS: Array<{
  id: 'student_parent' | 'teacher' | 'super_admin';
  label: string;
  helperPlaceholder: string;
  roleSummary: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'student_parent',
    label: 'Student / Parent',
    helperPlaceholder: 'aarav.10a@oakridgeschool.edu',
    roleSummary: 'Check attendance %, test results, apply for leave, or raise parent concerns with AI calls.',
    Icon: GraduationCap,
  },
  {
    id: 'teacher',
    label: 'Admin / Teacher',
    helperPlaceholder: 'priya.nair@oakridgeschool.edu',
    roleSummary: 'Upload attendance & marks, approve leaves, edit student details, and manage parent concerns.',
    Icon: Briefcase,
  },
  {
    id: 'super_admin',
    label: 'Super Admin',
    helperPlaceholder: 'principal@oakridgeschool.edu',
    roleSummary: 'Oversee fees, timetable, staff, campuses, exams, analytics, and school calendar.',
    Icon: Building2,
  },
];

const HERO_FEATURES = [
  {
    title: 'Live Attendance Tracking',
    detail: 'Instant % & daily subject logs',
    Icon: CalendarCheck2,
  },
  {
    title: 'Test Results & Analytics',
    detail: 'Marks, grades & radar insights',
    Icon: BookOpenCheck,
  },
  {
    title: 'Automated Parent AI Calls',
    detail: 'Concerns trigger instant follow-ups',
    Icon: PhoneCall,
  },
] as const;

export function AuthLoginScreen({
  embedded = false,
  onAuthenticated,
}: {
  embedded?: boolean;
  onAuthenticated?: (role: AuthRole) => void;
}) {
  const router = useRouter();
  const baseId = useId();
  const { setActiveRole } = useSchoolErp();

  const [roleGroup, setRoleGroup] = useState<'student_parent' | 'teacher' | 'super_admin'>('student_parent');
  const [isParentAccount, setIsParentAccount] = useState(false);
  const [mode, setMode] = useState<AuthMode>('signin');
  const [previewMode, setPreviewMode] = useState<'responsive' | 'mobile-frame'>('responsive');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('aarav.10a@oakridgeschool.edu');
  const [password, setPassword] = useState('oakridge123');
  const [rollNumber, setRollNumber] = useState('SCH-10A-001');
  const [schoolCode, setSchoolCode] = useState('OAK-BLR-01');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<FieldValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const resolvedRole: AuthRole =
    roleGroup === 'student_parent' ? (isParentAccount ? 'parent' : 'student') : roleGroup;

  const activeGroupMeta = ROLE_GROUPS.find((r) => r.id === roleGroup) ?? ROLE_GROUPS[0];

  const switchRoleGroup = (next: 'student_parent' | 'teacher' | 'super_admin') => {
    setRoleGroup(next);
    const meta = ROLE_GROUPS.find((r) => r.id === next);
    if (meta) setEmail(meta.helperPlaceholder);
    setFieldErrors({});
    setFormError(null);
    setFormSuccess(null);
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setFormError(null);
    setFormSuccess(null);
  };

  const completeSignIn = (role: AuthRole) => {
    setActiveRole(role);
    setFormSuccess(`Signed in as ${role.replace('_', ' ')}. Opening portal...`);
    if (onAuthenticated) {
      onAuthenticated(role);
      return;
    }
    router.push(getDestinationForRole(role));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (mode === 'forgot') {
      const emailErr = validateEmail(email);
      if (emailErr) {
        setFieldErrors({ email: emailErr });
        return;
      }
      setFieldErrors({});
      setFormSuccess(`Password reset link sent to ${email.trim()}.`);
      return;
    }

    if (mode === 'signup') {
      const errors = validateSignUp({
        role: resolvedRole,
        fullName,
        email,
        password,
        rollNumber,
        schoolCode,
      });
      setFieldErrors(errors);
      if (hasValidationErrors(errors)) return;
      setSubmitting(true);
      setTimeout(() => {
        setSubmitting(false);
        completeSignIn(resolvedRole);
      }, 350);
      return;
    }

    const errors = validateSignIn({ email, password });
    setFieldErrors(errors);
    if (hasValidationErrors(errors)) return;

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      completeSignIn(resolvedRole);
    }, 320);
  };

  const renderFormCardContent = (compact = false) => (
    <div className="space-y-4">
      {/* Three-Option Segmented Role Pill Selector */}
      <div className="space-y-2">
        <div
          role="tablist"
          aria-label="Select portal role"
          className="grid grid-cols-3 rounded-2xl bg-[#EEF1FB] p-1 border border-[#E0E5F7]"
        >
          {ROLE_GROUPS.map(({ id, label, Icon }) => {
            const isSelected = roleGroup === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => switchRoleGroup(id)}
                className={`flex items-center justify-center gap-1 rounded-xl py-2.5 px-1 text-[11px] sm:text-xs font-bold transition-all duration-200 ${
                  isSelected
                    ? 'bg-white text-[#3730A3] shadow-[0_4px_14px_-4px_rgba(30,27,75,0.16)] ring-1 ring-indigo-100'
                    : 'text-slate-500 hover:text-[#1E1B4B]'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 shrink-0 ${isSelected ? 'text-[#4F46E5]' : 'text-slate-400'}`} />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Workflow Branch: IF PARENT -> Raise Concern -> Automated AI Calls */}
        {roleGroup === 'student_parent' && (
          <div className="flex items-center justify-between rounded-xl bg-[#F5F4FF] px-3 py-2 border border-[#E0E7FF]">
            <span className="text-[11px] font-bold text-[#3730A3]">Account Type</span>
            <div className="flex items-center gap-1 rounded-full bg-white p-0.5 border border-[#E0E7FF]">
              <button
                type="button"
                onClick={() => setIsParentAccount(false)}
                className={`rounded-full px-3 py-1 text-[10.5px] font-bold transition ${
                  !isParentAccount ? 'bg-[#181824] text-white' : 'text-slate-500 hover:text-[#181824]'
                }`}
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsParentAccount(true);
                  setEmail('rajesh.verma@parent.mail');
                }}
                className={`rounded-full px-3 py-1 text-[10.5px] font-bold transition ${
                  isParentAccount ? 'bg-[#4F46E5] text-white' : 'text-slate-500 hover:text-[#181824]'
                }`}
              >
                Parent (AI Call)
              </button>
            </div>
          </div>
        )}

        <p className="px-0.5 text-[11.5px] font-medium text-slate-500 leading-snug">
          {activeGroupMeta.roleSummary}
        </p>
      </div>

      {/* Heading */}
      <div>
        <h2 className={`${compact ? 'text-xl' : 'text-[26px]'} font-extrabold tracking-tight text-[#0F172A]`}>
          {mode === 'signin'
            ? 'Welcome Back!'
            : mode === 'signup'
              ? 'Create ERP Account'
              : 'Reset Password'}
        </h2>
        <p className="mt-1 text-xs sm:text-[13px] font-medium text-slate-500">
          {mode === 'signin'
            ? 'Sign in to access your Oakridge School ERP portal.'
            : mode === 'signup'
              ? 'Enter your school details to get started.'
              : 'Enter your registered email to receive a reset link.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        {mode === 'signup' && (
          <>
            <div className="space-y-1">
              <label htmlFor={`${baseId}-fullname`} className="block text-xs font-bold text-[#1E293B]">
                Full Name
              </label>
              <div className="flex items-center gap-2.5 rounded-xl border border-[#E2E6F4] bg-[#F7F8FD] px-3.5 py-2.5 focus-within:bg-white focus-within:border-[#4F46E5] focus-within:ring-2 focus-within:ring-[#EEF2FF]">
                <User className="h-4 w-4 text-slate-400 shrink-0" />
                <input
                  id={`${baseId}-fullname`}
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full bg-transparent text-xs sm:text-sm font-medium text-[#0F172A] outline-none placeholder:text-slate-400"
                />
              </div>
              {fieldErrors.fullName && (
                <p className="text-[11px] font-semibold text-rose-600">{fieldErrors.fullName}</p>
              )}
            </div>

            {roleGroup === 'student_parent' && (
              <div className="space-y-1">
                <label htmlFor={`${baseId}-roll`} className="block text-xs font-bold text-[#1E293B]">
                  Student Roll Number
                </label>
                <div className="flex items-center gap-2.5 rounded-xl border border-[#E2E6F4] bg-[#F7F8FD] px-3.5 py-2.5 focus-within:bg-white focus-within:border-[#4F46E5]">
                  <GraduationCap className="h-4 w-4 text-slate-400 shrink-0" />
                  <input
                    id={`${baseId}-roll`}
                    type="text"
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    placeholder="SCH-10A-001"
                    className="w-full bg-transparent text-xs sm:text-sm font-medium text-[#0F172A] outline-none"
                  />
                </div>
              </div>
            )}

            {roleGroup === 'teacher' && (
              <div className="space-y-1">
                <label htmlFor={`${baseId}-code`} className="block text-xs font-bold text-[#1E293B]">
                  School Branch Code
                </label>
                <div className="flex items-center gap-2.5 rounded-xl border border-[#E2E6F4] bg-[#F7F8FD] px-3.5 py-2.5 focus-within:bg-white focus-within:border-[#4F46E5]">
                  <Building2 className="h-4 w-4 text-slate-400 shrink-0" />
                  <input
                    id={`${baseId}-code`}
                    type="text"
                    value={schoolCode}
                    onChange={(e) => setSchoolCode(e.target.value)}
                    placeholder="OAK-BLR-01"
                    className="w-full bg-transparent text-xs sm:text-sm font-medium text-[#0F172A] outline-none"
                  />
                </div>
              </div>
            )}
          </>
        )}

        <div className="space-y-1">
          <label htmlFor={`${baseId}-email`} className="block text-xs font-bold text-[#1E293B]">
            Email Address
          </label>
          <div
            className={`flex items-center gap-2.5 rounded-xl border bg-[#F7F8FD] px-3.5 py-2.5 transition-all duration-200 focus-within:bg-white focus-within:ring-2 ${
              fieldErrors.email
                ? 'border-rose-400 focus-within:ring-rose-200'
                : 'border-[#E2E6F4] focus-within:border-[#4F46E5] focus-within:ring-[#EEF2FF]'
            }`}
          >
            <Mail className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              id={`${baseId}-email`}
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: validateEmail(e.target.value) }));
                }
              }}
              placeholder={activeGroupMeta.helperPlaceholder}
              className="w-full bg-transparent text-xs sm:text-sm font-medium text-[#0F172A] outline-none placeholder:text-slate-400"
            />
          </div>
          {fieldErrors.email && (
            <p className="text-[11px] font-semibold text-rose-600">{fieldErrors.email}</p>
          )}
        </div>

        {mode !== 'forgot' && (
          <div className="space-y-1">
            <label htmlFor={`${baseId}-password`} className="block text-xs font-bold text-[#1E293B]">
              Password
            </label>
            <div
              className={`flex items-center gap-2.5 rounded-xl border bg-[#F7F8FD] px-3.5 py-2.5 transition-all duration-200 focus-within:bg-white focus-within:ring-2 ${
                fieldErrors.password
                  ? 'border-rose-400 focus-within:ring-rose-200'
                  : 'border-[#E2E6F4] focus-within:border-[#4F46E5] focus-within:ring-[#EEF2FF]'
              }`}
            >
              <Lock className="h-4 w-4 text-slate-400 shrink-0" />
              <input
                id={`${baseId}-password`}
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-transparent text-xs sm:text-sm font-medium text-[#0F172A] outline-none placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="text-slate-400 hover:text-[#1E1B4B] transition"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="text-[11px] font-semibold text-rose-600">{fieldErrors.password}</p>
            )}
          </div>
        )}

        {mode === 'signin' ? (
          <div className="flex items-center justify-between pt-0.5 text-xs">
            <button
              type="button"
              onClick={() => setRememberMe((prev) => !prev)}
              aria-pressed={rememberMe}
              className="inline-flex items-center gap-2 font-medium text-slate-600 hover:text-[#0F172A]"
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded border transition ${
                  rememberMe
                    ? 'border-[#4F46E5] bg-[#4F46E5] text-white'
                    : 'border-slate-300 bg-white text-transparent'
                }`}
              >
                <Check className="h-3 w-3 stroke-[3]" />
              </span>
              <span>Remember Me</span>
            </button>

            <button
              type="button"
              onClick={() => switchMode('forgot')}
              className="font-bold text-[#4F46E5] hover:text-[#3730A3] hover:underline"
            >
              Forgot Password?
            </button>
          </div>
        ) : (
          <div className="text-right text-xs">
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className="font-bold text-[#4F46E5] hover:underline"
            >
              ← Back to Sign In
            </button>
          </div>
        )}

        {formError && (
          <div role="alert" className="flex items-start gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 border border-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        {formSuccess && (
          <div role="status" className="flex items-start gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{formSuccess}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 text-xs sm:text-sm font-bold text-white shadow-[0_14px_30px_-10px_rgba(37,99,235,0.58)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 disabled:opacity-70"
          style={{
            background: 'linear-gradient(90deg, #2563EB 0%, #4F46E5 52%, #7C3AED 100%)',
          }}
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Signing In...</span>
            </>
          ) : (
            <>
              <span>
                {mode === 'signin'
                  ? `Enter ${
                      roleGroup === 'student_parent'
                        ? isParentAccount
                          ? 'Parent'
                          : 'Student'
                        : roleGroup === 'teacher'
                          ? 'Teacher'
                          : 'Super Admin'
                    } Portal`
                  : mode === 'signup'
                    ? 'Create Account'
                    : 'Send Reset Link'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="pt-1 text-center text-xs text-slate-500">
        {mode === 'signin' ? (
          <>
            Need an account?{' '}
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className="font-bold text-[#4F46E5] hover:underline"
            >
              Sign Up
            </button>
          </>
        ) : (
          <>
            Already registered?{' '}
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className="font-bold text-[#4F46E5] hover:underline"
            >
              Sign In
            </button>
          </>
        )}
      </div>
    </div>
  );

  const renderMobileComposition = (inPhoneFrame = false) => (
    <div
      className={
        inPhoneFrame
          ? 'w-[390px] max-w-full overflow-hidden rounded-[48px] bg-[#070D24] shadow-[0_36px_80px_-18px_rgba(6,11,34,0.68)] ring-[8px] ring-[#0F172A]'
          : 'w-full max-w-full overflow-x-hidden min-h-screen bg-[#070D24] flex flex-col'
      }
    >
      {inPhoneFrame && (
        <div className="relative z-20 flex items-center justify-between px-8 pt-3.5 pb-1.5 text-[12px] font-bold text-white bg-[#070D24]">
          <span>9:41</span>
          <div className="h-5 w-24 rounded-full bg-black/90" />
          <span>5G</span>
        </div>
      )}

      <div className={inPhoneFrame ? 'h-[750px] overflow-y-auto flex flex-col' : 'flex-1 flex flex-col'}>
        <div className="relative min-h-[212px] overflow-hidden px-5 pt-4 pb-8 text-white flex flex-col justify-between shrink-0">
          <img
            src="/campus-hero.jpg"
            alt="Oakridge School campus"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-50"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(155deg, rgba(6,11,34,0.92) 0%, rgba(21,50,145,0.78) 58%, rgba(67,56,202,0.58) 100%)',
            }}
          />

          <div className="relative z-10 flex items-center justify-between gap-2 min-w-0">
            <AbstractLogoMark size={34} variant="light" surface />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-blue-100 border border-white/20 shrink-0">
              <Sparkles className="h-3 w-3 text-sky-300" />
              <span>Oakridge ERP</span>
            </span>
          </div>

          <div className="relative z-10 space-y-1 pt-3">
            <h1 className="text-[29px] font-black tracking-tight leading-[1.04] text-white">
              School{' '}
              <span className="bg-gradient-to-r from-[#7DD3FC] via-[#A5B4FC] to-[#E9D5FF] bg-clip-text text-transparent">
                ERP Portal
              </span>
            </h1>
            <p className="text-xs font-semibold text-blue-100/95">
              Attendance. Results. Connected Families.
            </p>
          </div>
        </div>

        <div
          className="login-card-animate relative z-20 -mt-5 flex-1 rounded-t-[32px] px-5 pt-5 pb-7 shadow-[0_-16px_44px_-12px_rgba(6,11,34,0.52)]"
          style={{
            background: 'linear-gradient(180deg, #FFFFFF 0%, #FAF9FF 65%, #F3F1FF 100%)',
          }}
        >
          {renderFormCardContent(true)}
        </div>
      </div>
    </div>
  );

  return (
    <div className={`${embedded ? 'rounded-[28px] overflow-hidden' : 'min-h-screen'} relative bg-[#060B22]`}>
      {previewMode === 'mobile-frame' ? (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8 bg-gradient-to-br from-[#060B22] via-[#122266] to-[#3730A3]">
          <button
            type="button"
            onClick={() => setPreviewMode('responsive')}
            className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/14 px-4 py-2 text-xs font-bold text-white backdrop-blur-md border border-white/25 hover:bg-white/22 transition"
          >
            ← Return to Desktop Split View
          </button>
          {renderMobileComposition(true)}
        </div>
      ) : (
        <>
          <div className="md:hidden">{renderMobileComposition(false)}</div>

          <div className="hidden md:flex relative min-h-[700px] w-full overflow-hidden">
            <img
              src="/campus-hero.jpg"
              alt="Oakridge School campus architecture"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-65"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(112deg, rgba(6,11,34,0.94) 0%, rgba(15,28,84,0.86) 46%, rgba(55,48,163,0.68) 100%)',
              }}
            />

            <div className="relative z-10 mx-auto flex w-full max-w-[1320px] items-center justify-between gap-10 px-10 py-12">
              {/* Left Atmospheric Hero Column */}
              <div className="flex-1 max-w-xl text-white space-y-8">
                <div className="flex items-center gap-3">
                  <AbstractLogoMark size={40} variant="light" surface />
                  <div>
                    <div className="text-xs font-bold uppercase tracking-[0.22em] text-sky-300">
                      Oakridge International
                    </div>
                    <div className="text-sm font-semibold text-blue-100/80">
                      Unified School ERP Platform
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h1 className="text-5xl font-black tracking-[-0.03em] leading-[1.04]">
                    Smart Campus{' '}
                    <span className="bg-gradient-to-r from-[#7DD3FC] via-[#A5B4FC] to-[#E9D5FF] bg-clip-text text-transparent">
                      Attendance &amp; Results
                    </span>
                  </h1>
                  <p className="text-base text-blue-100/85 leading-relaxed max-w-md">
                    Real-time attendance percentages, test report cards, teacher uploads, leave workflows, and automated parent AI calls across Web, iOS &amp; Android.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 max-w-md">
                  {HERO_FEATURES.map(({ title, detail, Icon }) => (
                    <div
                      key={title}
                      className="flex items-center gap-3.5 rounded-2xl border border-white/15 bg-white/8 px-4 py-3 backdrop-blur-md"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/14 text-sky-300">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <div className="text-sm font-bold text-white">{title}</div>
                        <div className="text-xs text-blue-100/75">{detail}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-bold text-emerald-300 border border-emerald-400/25">
                    <ShieldCheck className="h-3.5 w-3.5" /> Web · iOS · Android Ready
                  </span>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('mobile-frame')}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-bold text-white border border-white/20 hover:bg-white/20 transition"
                  >
                    <Smartphone className="h-3.5 w-3.5" /> Preview Mobile Sheet
                  </button>
                </div>
              </div>

              {/* Right Elevated Soft-Lavender Card */}
              <div
                className="login-card-animate w-[440px] max-w-full rounded-[32px] p-8 shadow-[0_34px_80px_-20px_rgba(6,11,34,0.68)] border border-white/80"
                style={{
                  background: 'linear-gradient(180deg, #FFFFFF 0%, #FAF9FF 68%, #F2F0FF 100%)',
                }}
              >
                {renderFormCardContent(false)}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
