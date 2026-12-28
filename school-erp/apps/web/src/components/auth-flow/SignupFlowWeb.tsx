'use client';

import './erp-auth.css';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Eye, EyeOff, Fingerprint, MailCheck } from './signup-flow-icons';
import { spring } from './lib/tokens';
import { BRAND, ROLE_CONFIGS } from './data';
import { COL_W, COL_X, PAGE_H, PAGE_W } from './layout';
import { Panel } from './Panel';
import { resolveFlowPersona } from './ProfileCard';
import { AdminRoleSwitch, Field, Logo, MailToast, ModeSwitch, PrimaryButton } from './parts';
import { OtpTwofold } from './otp-twofold/OtpTwofold';
import { CODE, SUBJECT_TEACHER_ACCOUNTS } from './service';
import { usePortalAuthFlow, type AccountResult, type PortalAuthFlow } from './useSignupFlow';

export interface SignupFlowWebProps {
  particles?: boolean;
  onAccount?: (account: AccountResult, via: 'login') => void;
}

export function SignupFlowWeb({ particles = true, onAccount }: SignupFlowWebProps) {
  const flow = usePortalAuthFlow({ particles, onAccount });
  const covered = (m: 'parent' | 'admin') => flow.mode !== m || !!flow.finale;

  const wrapperRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const updateScale = () => {
      const w = window.innerWidth;
      const mobile = w < 768;
      setIsMobile(mobile);
      if (!wrapperRef.current || mobile) return;
      const availW = wrapperRef.current.clientWidth;
      const availH = Math.max(480, window.innerHeight - 108);
      const next = Math.min(1, availW / PAGE_W, availH / PAGE_H);
      setScale(next);
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  if (isMobile) {
    const isParent = flow.mode === 'parent';
    const cfg = isParent ? ROLE_CONFIGS.parent : ROLE_CONFIGS[flow.adminRole];
    const isForgot = flow.forgotStep !== 'none';
    const wrong = flow.loginStatus === 'wrong';
    const emailField = isParent ? 'parent-email' : 'admin-email';
    const passField = isParent ? 'parent-password' : 'admin-password';
    const emailVal = isParent ? flow.parentEmail : flow.adminEmail;
    const passVal = isParent ? flow.parentPassword : flow.adminPassword;

    return (
      <div ref={wrapperRef} className="w-full flex justify-center py-2">
        <motion.div
          ref={flow.rootRef}
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={
            flow.leaving
              ? { opacity: 0, scale: 0.96, y: -12, filter: 'blur(6px)' }
              : { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }
          }
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-[420px] rounded-[24px] bg-white p-4 sm:p-6 shadow-[0_24px_60px_-24px_rgba(24,24,36,0.22)] border border-slate-100 overflow-hidden"
          role="group"
          aria-label={`${BRAND.fullName}: Parent and Admin Login`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {flow.finale ? (
              <motion.div
                key="mobile-finale"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="py-10 text-center space-y-3"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#181824] text-white">
                  <Check size={22} strokeWidth={2.8} />
                </div>
                <h2 className="su-display text-2xl font-bold text-[#181824]">
                  Welcome back, {resolveFlowPersona(flow).name.trim().split(/\s+/)[0] || 'there'}
                </h2>
                <p className="text-xs font-semibold text-[#475569]">
                  Opening your {isParent ? 'Parent' : cfg.shortLabel} portalâ€¦
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="mobile-form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <Logo />
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[#EEF0FF] px-2.5 py-0.5 text-[10.5px] sm:text-[11px] font-bold text-[#3730A3]">
                    {cfg.defaultId}
                  </span>
                </div>

                <div className="mt-5">
                  <h1 className="su-display text-[26px] leading-[32px] font-bold text-[#181824]">
                    {isForgot ? 'Reset password' : isParent ? 'Parent Portal' : `${cfg.shortLabel} Console`}
                  </h1>
                  <p className="mt-1 text-[13px] text-[#475569]">{cfg.loginSubtitle}</p>
                </div>

                <div className="mt-4">
                  <ModeSwitch flow={flow} />
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  {isForgot ? (
                    <ForgotPasswordFlow flow={flow} roleLabel={isParent ? 'Parent' : cfg.shortLabel} />
                  ) : (
                    <motion.div
                      key={`mobile-${flow.mode}-${flow.adminRole}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="mt-3.5 space-y-3"
                    >
                      {!isParent && <AdminRoleSwitch flow={flow} />}

                      {!isParent && flow.adminRole === 'admin' && (
                        <div className="flex flex-wrap gap-1.5">
                          {SUBJECT_TEACHER_ACCOUNTS.map((t) => {
                            const active = flow.adminEmail.toLowerCase() === t.email.toLowerCase();
                            return (
                              <button
                                key={t.subjectCode}
                                type="button"
                                aria-pressed={active} onClick={() => flow.selectSubjectTeacher(t.email, t.password)}
                                className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                                  active
                                    ? 'bg-[#181824] text-white'
                                    : 'bg-[#F4F5FB] text-[#475569] hover:text-[#181824]'
                                }`}
                              >
                                {t.subjectName.replace(' Studies', '')}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <Field
                        flow={flow}
                        id={emailField}
                        label={isParent ? 'Parent email' : `${cfg.shortLabel} email`}
                        value={emailVal}
                        type="email"
                        autoComplete="email"
                        error={flow.errors[emailField]}
                      />

                      <Field
                        flow={flow}
                        id={passField}
                        label="Password"
                        value={passVal}
                        secret={!flow.showPassword}
                        autoComplete="current-password"
                        error={flow.errors[passField] ?? (wrong ? 'Incorrect password. Please check your credentials.' : undefined)}
                        right={
                          <button
                            type="button"
                            className="su-icon-btn"
                            aria-label={flow.showPassword ? 'Hide password' : 'Show password'}
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={flow.toggleShowPassword}
                          >
                            {flow.showPassword ? <EyeOff size={18} strokeWidth={2.1} /> : <Eye size={18} strokeWidth={2.1} />}
                          </button>
                        }
                      />

                      <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between text-[12px]">
                        <button
                          type="button"
                          className="flex items-center gap-2 cursor-pointer text-[#475569] min-w-0"
                          onClick={() => flow.setRememberOption(!flow.rememberOption)}
                        >
                          <span className="su-check shrink-0" style={{ opacity: flow.rememberOption ? 1 : 0.3 }}>
                            <Check size={11} strokeWidth={3.4} color="#fff" />
                          </span>
                          <span className="text-left leading-snug">{cfg.loginOptionLabel}</span>
                        </button>
                        <button
                          type="button"
                          onClick={flow.openForgotPassword}
                          className="font-bold text-[#4F46E5] cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          Forgot password?
                        </button>
                      </div>

                      <PrimaryButton
                        label={isParent ? 'Log in as Parent' : `Log in as ${cfg.shortLabel}`}
                        busy={flow.loginStatus === 'loading'}
                        done={flow.loginStatus === 'ok'}
                        onClick={flow.next}
                        icon={<ArrowRight size={17} strokeWidth={2.4} />}
                      />

                      <button type="button" className="su-btn--ghost w-full" onClick={flow.next}>
                        <Fingerprint size={18} strokeWidth={2.1} /> {cfg.ssoLabel}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

          <MailToast flow={flow} code={CODE} />
          <div className="su-sr" aria-live="polite">
            {flow.announce}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div ref={wrapperRef} className="w-full flex justify-center overflow-hidden">
      <div
        style={{
          width: PAGE_W * scale,
          height: PAGE_H * scale,
          position: 'relative',
        }}
      >
        <motion.div
          ref={flow.rootRef}
          className="su-root"
          animate={
            flow.leaving
              ? { opacity: 0, scale: 0.965, y: -14, filter: 'blur(6px)' }
              : { opacity: 1, scale, y: 0, filter: 'blur(0px)' }
          }
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          style={{
            width: PAGE_W,
            height: PAGE_H,
            transformOrigin: 'top left',
          }}
          role="group"
          aria-label={`${BRAND.fullName}: Parent and Admin Login`}
        >
          <ParentLoginForm flow={flow} inert={covered('parent')} />
          <AdminLoginForm flow={flow} inert={covered('admin')} />
          <Panel flow={flow} />
          <MailToast flow={flow} code={CODE} />
          <div className="su-sr" aria-live="polite">
            {flow.announce}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function ForgotPasswordFlow({ flow, roleLabel }: { flow: PortalAuthFlow; roleLabel: string }) {
  return (
    <motion.div
      key={`forgot-${flow.forgotStep}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="mt-4 space-y-3.5"
    >
      {flow.forgotStep === 'email' && (
        <>
          <div className="flex items-center gap-3">
            <span className="su-mailicon">
              <MailCheck size={20} strokeWidth={2.1} />
            </span>
            <div className="text-[13px] leading-snug text-[#475569]">
              Reset your <b className="text-[#181824]">{roleLabel}</b> password via 6-digit OTP verification.
            </div>
          </div>
          <Field
            flow={flow}
            id="forgot-email"
            label={`${roleLabel} email`}
            value={flow.forgotEmail}
            type="email"
            autoComplete="email"
            error={flow.errors['forgot-email']}
          />
          <PrimaryButton
            label="Send OTP code"
            busy={flow.forgotBusy}
            onClick={flow.next}
            icon={<ArrowRight size={17} strokeWidth={2.4} />}
          />
        </>
      )}

      {flow.forgotStep === 'otp' && (
        <>
          <div className="text-[12.5px] text-[#475569]">
            Enter the 6-digit OTP sent to <b className="text-[#181824]">{flow.forgotEmail}</b>
          </div>
          <OtpTwofold
            ref={flow.otpRef}
            resendAfter={30}
            continueLabel="Set New Password"
            verify={async (code) => {
              const ok = await flow.verifyCodeCheck(code);
              return { ok, attemptsLeft: ok ? 3 : 2 };
            }}
            resend={async () => {
              await flow.sendResetCode(flow.forgotEmail);
              flow.setToast(true);
            }}
            onContinue={() => flow.setForgotStep('reset')}
          />
        </>
      )}

      {flow.forgotStep === 'reset' && (
        <>
          <div className="text-[13px] font-semibold text-[#047857]">
            âœ“ OTP verified â€” set a new password
          </div>
          <Field
            flow={flow}
            id="new-password"
            label="New password (min 8 chars)"
            value={flow.newPassword}
            secret={!flow.showPassword}
            autoComplete="new-password"
            error={flow.errors['new-password']}
          />
          <Field
            flow={flow}
            id="confirm-password"
            label="Confirm new password"
            value={flow.confirmPassword}
            secret={!flow.showPassword}
            autoComplete="new-password"
            error={flow.errors['confirm-password']}
          />
          <PrimaryButton
            label="Save & return to login"
            busy={flow.forgotBusy}
            onClick={flow.next}
            icon={<ArrowRight size={17} strokeWidth={2.4} />}
          />
        </>
      )}

      <div className="text-center pt-1">
        <button
          type="button"
          onClick={flow.cancelForgotPassword}
          className="text-[12.5px] font-bold text-[#4F46E5] cursor-pointer"
        >
          â† Back to {roleLabel} login
        </button>
      </div>
    </motion.div>
  );
}

/* ---- Half 1: Parent Login (Right column, panel on the left) ---------------------------------- */

function ParentLoginForm({ flow, inert }: { flow: PortalAuthFlow; inert: boolean }) {
  const wrong = flow.loginStatus === 'wrong';
  const cfg = ROLE_CONFIGS.parent;
  const isForgot = flow.mode === 'parent' && flow.forgotStep !== 'none';

  return (
    <div data-form="login" className="su-form" style={{ left: COL_X.login, width: COL_W }} inert={inert}>
      <div data-rise className="flex h-8 items-center justify-between">
        <Logo />
        <span className="rounded-full bg-[#EEF0FF] px-2.5 py-0.5 text-[11px] font-bold text-[#3730A3]">
          {cfg.defaultId}
        </span>
      </div>

      <div data-rise className="mt-6">
        <h1 className="su-display text-[30px] leading-[36px] font-bold text-[#181824]">
          {isForgot ? 'Reset password' : 'Parent Portal'}
        </h1>
        <p className="mt-1 text-[13.5px] truncate" style={{ color: 'var(--ink-2)' }}>
          {cfg.loginSubtitle}
        </p>
      </div>

      <div data-rise className="mt-4">
        <ModeSwitch flow={flow} />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {isForgot ? (
          <ForgotPasswordFlow flow={flow} roleLabel="Parent" />
        ) : (
          <motion.div
            key="parent-login-fields"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            <div data-rise className="mt-4">
              <Field
                flow={flow}
                id="parent-email"
                label="Parent email"
                value={flow.parentEmail}
                type="email"
                autoComplete="email"
                error={flow.errors['parent-email']}
              />
            </div>

            <div data-rise className="mt-3">
              <Field
                flow={flow}
                id="parent-password"
                label="Password"
                value={flow.parentPassword}
                secret={!flow.showPassword}
                autoComplete="current-password"
                error={flow.errors['parent-password'] ?? (wrong ? 'Incorrect password. Please check your credentials.' : undefined)}
                right={
                  <button
                    type="button"
                    className="su-icon-btn"
                    aria-label={flow.showPassword ? 'Hide password' : 'Show password'}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={flow.toggleShowPassword}
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={flow.showPassword ? 'off' : 'on'}
                        className="flex"
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.6, opacity: 0, transition: { duration: 0.1 } }}
                        transition={spring.snappy}
                      >
                        {flow.showPassword ? <EyeOff size={18} strokeWidth={2.1} /> : <Eye size={18} strokeWidth={2.1} />}
                      </motion.span>
                    </AnimatePresence>
                  </button>
                }
              />
            </div>

            <div data-rise className="mt-4 flex items-center justify-between text-[12.5px]">
              <button
                type="button"
                className="flex items-center gap-2 cursor-pointer"
                style={{ color: 'var(--ink-2)' }}
                onClick={() => flow.setRememberOption(!flow.rememberOption)}
              >
                <span className="su-check" style={{ opacity: flow.rememberOption ? 1 : 0.3 }}>
                  <Check size={11} strokeWidth={3.4} color="#fff" />
                </span>
                {cfg.loginOptionLabel}
              </button>
              <button
                type="button"
                onClick={flow.openForgotPassword}
                className="font-bold text-[#4F46E5] cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            <div data-rise className="mt-4">
              <PrimaryButton
                label="Log in as Parent"
                busy={flow.loginStatus === 'loading'}
                done={flow.loginStatus === 'ok'}
                onClick={flow.next}
                icon={<ArrowRight size={17} strokeWidth={2.4} />}
              />
            </div>

            <div data-rise className="su-divider mt-3.5">
              <span>or</span>
            </div>

            <div data-rise className="mt-3.5">
              <button type="button" className="su-btn--ghost w-full" onClick={flow.next}>
                <Fingerprint size={18} strokeWidth={2.1} /> {cfg.ssoLabel}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div data-rise className="su-form__foot">
        School staff or leadership?{' '}
        <button
          type="button"
          className="font-bold text-[#4F46E5] cursor-pointer"
          onClick={() => flow.toggleMode('admin')}
        >
          Admin / Super Admin â†’
        </button>
      </div>
    </div>
  );
}

/* ---- Half 2: Admin / Super Admin Login (Left column, panel on the right) --------------------- */

function AdminLoginForm({ flow, inert }: { flow: PortalAuthFlow; inert: boolean }) {
  const wrong = flow.loginStatus === 'wrong';
  const cfg = ROLE_CONFIGS[flow.adminRole];
  const isForgot = flow.mode === 'admin' && flow.forgotStep !== 'none';

  return (
    <div data-form="signup" className="su-form" style={{ left: COL_X.signup, width: COL_W }} inert={inert}>
      <div data-rise className="flex h-8 items-center justify-between">
        <Logo />
        <span className="rounded-full bg-[#EEF0FF] px-2.5 py-0.5 text-[11px] font-bold text-[#3730A3]">
          {cfg.defaultId}
        </span>
      </div>

      <div data-rise className="mt-6">
        <h1 className="su-display text-[30px] leading-[36px] font-bold text-[#181824]">
          {isForgot ? 'Reset password' : `${cfg.shortLabel} Console`}
        </h1>
        <p className="mt-1 text-[13.5px] truncate" style={{ color: 'var(--ink-2)' }}>
          {cfg.loginSubtitle}
        </p>
      </div>

      <div data-rise className="mt-4">
        <ModeSwitch flow={flow} />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {isForgot ? (
          <ForgotPasswordFlow flow={flow} roleLabel={cfg.shortLabel} />
        ) : (
          <motion.div
            key="admin-login-fields"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            <div data-rise className="mt-3.5">
              <AdminRoleSwitch flow={flow} />
            </div>

            {flow.adminRole === 'admin' && (
              <div data-rise className="mt-2.5 flex flex-wrap gap-1.5">
                {SUBJECT_TEACHER_ACCOUNTS.map((t) => {
                  const active = flow.adminEmail.toLowerCase() === t.email.toLowerCase();
                  return (
                    <button
                      key={t.subjectCode}
                      type="button"
                      aria-pressed={active} onClick={() => flow.selectSubjectTeacher(t.email, t.password)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                        active
                          ? 'bg-[#181824] text-white'
                          : 'bg-[#F4F5FB] text-[#475569] hover:text-[#181824]'
                      }`}
                    >
                      {t.subjectName.replace(' Studies', '')}
                    </button>
                  );
                })}
              </div>
            )}

            <div data-rise className="mt-3.5">
              <Field
                flow={flow}
                id="admin-email"
                label={`${cfg.shortLabel} email`}
                value={flow.adminEmail}
                type="email"
                autoComplete="email"
                error={flow.errors['admin-email']}
              />
            </div>

            <div data-rise className="mt-3">
              <Field
                flow={flow}
                id="admin-password"
                label="Password"
                value={flow.adminPassword}
                secret={!flow.showPassword}
                autoComplete="current-password"
                error={flow.errors['admin-password'] ?? (wrong ? 'Incorrect password. Please check your credentials.' : undefined)}
                right={
                  <button
                    type="button"
                    className="su-icon-btn"
                    aria-label={flow.showPassword ? 'Hide password' : 'Show password'}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={flow.toggleShowPassword}
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={flow.showPassword ? 'off' : 'on'}
                        className="flex"
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.6, opacity: 0, transition: { duration: 0.1 } }}
                        transition={spring.snappy}
                      >
                        {flow.showPassword ? <EyeOff size={18} strokeWidth={2.1} /> : <Eye size={18} strokeWidth={2.1} />}
                      </motion.span>
                    </AnimatePresence>
                  </button>
                }
              />
            </div>

            <div data-rise className="mt-4 flex items-center justify-between text-[12.5px]">
              <button
                type="button"
                className="flex items-center gap-2 cursor-pointer"
                style={{ color: 'var(--ink-2)' }}
                onClick={() => flow.setRememberOption(!flow.rememberOption)}
              >
                <span className="su-check" style={{ opacity: flow.rememberOption ? 1 : 0.3 }}>
                  <Check size={11} strokeWidth={3.4} color="#fff" />
                </span>
                {cfg.loginOptionLabel}
              </button>
              <button
                type="button"
                onClick={flow.openForgotPassword}
                className="font-bold text-[#4F46E5] cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            <div data-rise className="mt-4">
              <PrimaryButton
                label={`Log in as ${cfg.shortLabel}`}
                busy={flow.loginStatus === 'loading'}
                done={flow.loginStatus === 'ok'}
                onClick={flow.next}
                icon={<ArrowRight size={17} strokeWidth={2.4} />}
              />
            </div>

            <div data-rise className="su-divider mt-3.5">
              <span>or</span>
            </div>

            <div data-rise className="mt-3.5">
              <button type="button" className="su-btn--ghost w-full" onClick={flow.next}>
                <Fingerprint size={18} strokeWidth={2.1} /> {cfg.ssoLabel}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div data-rise className="su-form__foot">
        Looking for family access?{' '}
        <button
          type="button"
          className="font-bold text-[#4F46E5] cursor-pointer"
          onClick={() => flow.toggleMode('parent')}
        >
          â† Parent Login
        </button>
      </div>
    </div>
  );
}
