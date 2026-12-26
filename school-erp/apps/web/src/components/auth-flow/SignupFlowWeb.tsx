'use client';

import './erp-auth.css';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Camera,
  Check,
  Eye,
  EyeOff,
  Fingerprint,
  ImagePlus,
  MailCheck,
  UploadCloud,
} from './signup-flow-icons';
import { spring } from './lib/tokens';
import { AVATARS, BRAND, ROLE_CONFIGS } from './data';
import { COL_W, COL_X, PAGE_H, PAGE_W } from './layout';
import { Panel } from './Panel';
import { PhotoEditor } from './Editor';
import {
  Field,
  Logo,
  MailToast,
  ModeSwitch,
  PrimaryButton,
  RoleOptionChips,
  RoleSelector,
  RollText,
  Stepper,
  UsernameField,
  UsernameStatus,
} from './parts';
import { OtpTwofold } from './otp-twofold/OtpTwofold';
import { CODE, sendCode } from './service';
import { STEP_LABELS, useSignupFlow, type AccountResult, type SignupFlow } from './useSignupFlow';

export interface SignupFlowWebProps {
  particles?: boolean;
  onAccount?: (account: AccountResult, via: 'signup' | 'login') => void;
}

const TITLES = {
  details: ['Create your ERP account', `Join ${BRAND.members} students, parents & faculty.`],
  verify: ['Verify your school email', ''],
  photo: ['Add a campus ID photo', 'Drop a photo onto the circle, or pick an avatar.'],
} as const;

export function SignupFlowWeb({ particles = true, onAccount }: SignupFlowWebProps) {
  const flow = useSignupFlow({ particles, onAccount });
  const covered = (m: 'login' | 'signup') => flow.mode !== m || !!flow.finale;

  const wrapperRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      if (!wrapperRef.current) return;
      const availW = wrapperRef.current.clientWidth;
      const availH = Math.max(480, window.innerHeight - 108);
      const next = Math.min(1, availW / PAGE_W, availH / PAGE_H);
      setScale(next);
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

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
          aria-label={`${BRAND.fullName}: log in or create an account`}
        >
          <LoginForm flow={flow} inert={covered('login')} />
          <SignupForm flow={flow} inert={covered('signup')} />
          <Panel flow={flow} />
          <MailToast flow={flow} code={CODE} />
          <PhotoEditor flow={flow} />
          <div data-part="flight" aria-hidden className="pointer-events-none absolute inset-0" style={{ zIndex: 60 }} />
          <div className="su-sr" aria-live="polite">
            {flow.announce}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function LoginForm({ flow, inert }: { flow: SignupFlow; inert: boolean }) {
  const wrong = flow.loginStatus === 'wrong';
  const roleCfg = ROLE_CONFIGS[flow.role];

  return (
    <div data-form="login" className="su-form" style={{ left: COL_X.login, width: COL_W }} inert={inert}>
      <div data-rise className="flex h-8 items-center justify-between">
        <Logo />
        <span className="rounded-full bg-[#EEF0FF] px-2.5 py-0.5 text-[11px] font-bold text-[#3730A3]">
          Demo: oakridge123
        </span>
      </div>

      <div data-rise className="mt-6">
        <h1 className="su-display text-[30px] leading-[36px] font-bold text-[#181824]">Welcome back</h1>
        <div className="mt-1 h-[22px] overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={flow.role}
              className="text-[13.5px] truncate"
              style={{ color: 'var(--ink-2)' }}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {roleCfg.loginSubtitle}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      <div data-rise className="mt-4">
        <ModeSwitch flow={flow} />
      </div>

      <div data-rise className="mt-3.5">
        <RoleSelector flow={flow} scope="login" />
      </div>

      <div data-rise className="mt-3.5">
        <Field
          flow={flow}
          id="login-email"
          label={`${roleCfg.shortLabel} email`}
          value={flow.loginEmail}
          type="email"
          autoComplete="email"
          error={flow.errors['login-email']}
        />
      </div>

      <div data-rise className="mt-2.5">
        <Field
          flow={flow}
          id="login-password"
          label="Password"
          value={flow.loginPassword}
          secret={!flow.showPassword}
          autoComplete="current-password"
          error={flow.errors['login-password'] ?? (wrong ? 'Incorrect password (try oakridge123)' : undefined)}
          right={
            <button
              type="button"
              className="su-icon-btn"
              aria-label={flow.showPassword ? 'Hide password' : 'Show password'}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => flow.handle.toggleShowPassword()}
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

      <div data-rise className="mt-3.5 flex items-center justify-between text-[12.5px]">
        <button
          type="button"
          className="flex items-center gap-2 cursor-pointer"
          style={{ color: 'var(--ink-2)' }}
          onClick={() => flow.setRememberOption(!flow.rememberOption)}
        >
          <span className="su-check" style={{ opacity: flow.rememberOption ? 1 : 0.3 }}>
            <Check size={11} strokeWidth={3.4} color="#fff" />
          </span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={roleCfg.loginOptionLabel}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
            >
              {roleCfg.loginOptionLabel}
            </motion.span>
          </AnimatePresence>
        </button>
        <span className="rounded-full bg-[#EEF0FF] px-2 py-0.5 text-[11px] font-bold text-[#3730A3]">
          {roleCfg.defaultId}
        </span>
      </div>

      <div data-rise className="mt-4">
        <PrimaryButton
          label={`Log in as ${roleCfg.shortLabel}`}
          busy={flow.loginStatus === 'loading'}
          done={flow.loginStatus === 'ok'}
          onClick={flow.handle.next}
          icon={<ArrowRight size={17} strokeWidth={2.4} />}
        />
      </div>

      <div data-rise className="su-divider mt-3.5">
        <span>or</span>
      </div>

      <div data-rise className="mt-3.5">
        <button type="button" className="su-btn--ghost w-full" onClick={flow.handle.next}>
          <Fingerprint size={18} strokeWidth={2.1} /> {roleCfg.ssoLabel}
        </button>
      </div>

      <div data-rise className="su-form__foot">
        New to {BRAND.name}?{' '}
        <button
          type="button"
          className="font-bold text-[#4F46E5] cursor-pointer"
          onClick={() => flow.handle.toggle('signup')}
        >
          Create an account
        </button>
      </div>
    </div>
  );
}

function SignupForm({ flow, inert }: { flow: SignupFlow; inert: boolean }) {
  const [title, sub] = TITLES[flow.step];
  const subtitle = flow.step === 'verify' ? `Enter the code sent to ${flow.email || 'your email'}` : sub;
  const stepLabel = flow.step === 'photo' ? 'Last step' : `Step ${flow.stepIndex + 1} of 3`;

  return (
    <div data-form="signup" className="su-form" style={{ left: COL_X.signup, width: COL_W }} inert={inert}>
      <div data-rise className="flex h-8 items-center justify-between">
        <Logo />
        <RollText
          text={stepLabel}
          className="h-[18px] text-[12px] leading-[18px] font-bold"
          style={{ color: 'var(--ink-3)' }}
        />
      </div>

      <div data-rise className="mt-4">
        <RollText text={title} className="su-display h-[36px] text-[28px] leading-[36px] font-bold text-[#181824]" />
        <RollText
          text={subtitle}
          className="mt-0.5 h-[20px] text-[13.5px] leading-[20px]"
          style={{ color: 'var(--ink-2)' }}
        />
      </div>

      <div data-rise className="mt-3.5">
        <ModeSwitch flow={flow} />
      </div>

      <div data-rise className="mt-3">
        <Stepper index={flow.stepIndex} labels={STEP_LABELS} />
      </div>

      <div className="relative mt-3.5" style={{ height: 425 }}>
        <DetailsStep flow={flow} />
        <VerifyStep flow={flow} />
        <PhotoStep flow={flow} />
      </div>

      <div data-rise className="su-form__foot">
        Already registered?{' '}
        <button
          type="button"
          className="font-bold text-[#4F46E5] cursor-pointer"
          onClick={() => flow.handle.toggle('login')}
        >
          Log in
        </button>
      </div>
    </div>
  );
}

function Pane({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <div
      data-step={id}
      className="absolute inset-0"
      style={id === 'details' ? undefined : { visibility: 'hidden', opacity: 0 }}
    >
      {children}
    </div>
  );
}

function DetailsStep({ flow }: { flow: SignupFlow }) {
  const roleCfg = ROLE_CONFIGS[flow.role];
  return (
    <Pane id="details">
      <div data-rise className="mb-2.5">
        <RoleSelector flow={flow} scope="signup" />
      </div>
      <div data-rise>
        <Field flow={flow} id="name" label="Full name" value={flow.name} autoComplete="name" error={flow.errors.name} />
      </div>
      <div data-rise className="mt-2 grid grid-cols-2 gap-2">
        <Field
          flow={flow}
          id="email"
          label={`${roleCfg.shortLabel} email`}
          value={flow.email}
          type="email"
          autoComplete="email"
          error={flow.errors.email}
        />
        <Field
          flow={flow}
          id="idCode"
          label={roleCfg.idLabel}
          value={flow.idCode}
          error={flow.errors.idCode}
        />
      </div>
      <div data-rise className="mt-2">
        <UsernameField flow={flow} />
      </div>
      <div data-rise className="mt-1">
        <UsernameStatus flow={flow} />
      </div>
      <div data-rise className="mt-1.5">
        <RoleOptionChips flow={flow} />
      </div>
      <div data-rise className="mt-3">
        <PrimaryButton
          label={`Continue as ${roleCfg.shortLabel}`}
          busy={flow.sending}
          onClick={flow.handle.next}
          icon={<ArrowRight size={17} strokeWidth={2.4} />}
        />
      </div>
    </Pane>
  );
}

function VerifyStep({ flow }: { flow: SignupFlow }) {
  return (
    <Pane id="verify">
      <div data-rise className="flex items-center gap-3 mb-3">
        <span className="su-mailicon">
          <MailCheck size={20} strokeWidth={2.1} />
        </span>
        <div className="text-[12.5px] leading-snug" style={{ color: 'var(--ink-2)' }}>
          Enter the 6-digit code sent to <b className="text-[#181824]">{flow.email || 'your email'}</b>.
        </div>
      </div>

      <div data-rise>
        <OtpTwofold
          ref={flow.otpRef}
          resendAfter={30}
          verify={async (code) => {
            const ok = await flow.verifyCodeCheck(code);
            return { ok, attemptsLeft: ok ? 3 : 2 };
          }}
          resend={async () => {
            await sendCode(flow.email);
            flow.setToast(true);
          }}
          onVerified={() => {
            flow.markVerifiedAndAdvance(false);
          }}
          onContinue={() => {
            flow.markVerifiedAndAdvance(true);
          }}
        />
      </div>

      <div data-rise className="mt-3 text-center text-[12.5px]" style={{ color: 'var(--ink-3)' }}>
        Wrong address?{' '}
        <button type="button" className="font-semibold cursor-pointer" style={{ color: 'var(--accent)' }} onClick={flow.changeEmail}>
          Change email
        </button>
      </div>
    </Pane>
  );
}

function PhotoStep({ flow }: { flow: SignupFlow }) {
  const input = useRef<HTMLInputElement>(null);
  const p = flow.photo;
  const u = flow.upload;
  const uploading = u.status === 'uploading';
  const done = u.status === 'done' && p?.kind === 'upload';
  const R = 62;
  const C = 2 * Math.PI * R;
  const roleCfg = ROLE_CONFIGS[flow.role];
  const status = flow.errors.photo
    ? { text: flow.errors.photo, tone: 'var(--bad)' }
    : flow.dropHover
      ? { text: 'Drop to upload', tone: 'var(--accent)' }
      : uploading
        ? {
            text: `Uploading… ${((u.size * u.progress) / 1048576).toFixed(1)} of ${(u.size / 1048576).toFixed(1)} MB`,
            tone: 'var(--ink-2)',
          }
        : done
          ? { text: 'Uploaded · looking great', tone: 'var(--good-ink)' }
          : p?.kind === 'avatar'
            ? { text: 'Avatar selected', tone: 'var(--good-ink)' }
            : { text: 'Drag it here, or browse · JPG or PNG', tone: 'var(--ink-3)' };

  return (
    <Pane id="photo">
      <div data-rise className="flex items-center gap-5">
        <motion.div
          className="su-photo"
          data-part="photo-circle"
          data-hover={flow.dropHover ? '' : undefined}
          data-error={flow.errors.photo ? '' : undefined}
          role="button"
          tabIndex={0}
          aria-label="Upload a profile photo"
          animate={{ scale: flow.dropHover ? 1.07 : 1 }}
          transition={spring.snappy}
          onClick={() => !uploading && input.current?.click()}
          onDragEnter={(e) => {
            e.preventDefault();
            flow.setDropHover(true);
          }}
          onDragOver={(e) => e.preventDefault()}
          onDragLeave={() => flow.setDropHover(false)}
          onDrop={(e) => {
            e.preventDefault();
            flow.setDropHover(false);
            const f = e.dataTransfer.files?.[0];
            if (f) flow.handle.uploadPhoto(f);
          }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {p ? (
              <motion.img
                key={p.src}
                src={p.src}
                alt="Your photo"
                initial={{ scale: p.kind === 'avatar' ? 0.6 : 1, opacity: p.kind === 'avatar' ? 0 : 1 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={spring.bouncy}
              />
            ) : (
              <motion.span
                key="empty"
                className="flex flex-col items-center gap-1"
                style={{ color: flow.dropHover ? 'var(--accent)' : 'var(--ink-3)' }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
              >
                {flow.dropHover ? <UploadCloud size={28} strokeWidth={1.9} /> : <Camera size={26} strokeWidth={1.9} />}
                <span className="text-[11.5px] font-semibold">{flow.dropHover ? 'Drop here' : 'Add photo'}</span>
              </motion.span>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {uploading && (
              <motion.span
                key="scrim"
                className="su-photo__scrim su-display"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.3 } }}
              >
                {Math.round(u.progress * 100)}%
              </motion.span>
            )}
          </AnimatePresence>
          <svg className="su-photo__ring" width={136} height={136} viewBox="0 0 136 136" aria-hidden>
            <circle cx={68} cy={68} r={R} fill="none" stroke="var(--track)" strokeWidth={4} opacity={uploading || done ? 1 : 0} />
            <motion.circle
              cx={68}
              cy={68}
              r={R}
              fill="none"
              strokeWidth={4}
              strokeLinecap="round"
              strokeDasharray={C}
              initial={false}
              animate={{
                strokeDashoffset: C * (1 - (uploading || done ? u.progress : 0)),
                stroke: done ? 'var(--good)' : 'var(--accent)',
                opacity: uploading || done ? 1 : 0,
              }}
              transition={{
                strokeDashoffset: { duration: 0.08, ease: 'linear' },
                stroke: { duration: 0.3 },
                opacity: { duration: 0.3, delay: done ? 1.1 : 0 },
              }}
              transform="rotate(-90 68 68)"
            />
          </svg>
          <AnimatePresence>
            {done && (
              <motion.span
                key="ok"
                className="su-photo__ok"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={spring.bouncy}
              >
                <Check size={13} strokeWidth={3.6} color="#fff" />
              </motion.span>
            )}
          </AnimatePresence>
          <span data-part="drop-ripple" className="su-photo__ripple" />
        </motion.div>

        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-semibold">{done ? 'Your photo' : 'Upload a photo'}</div>
          <div className="relative mt-0.5 h-[18px] text-[12.5px]">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={status.text.replace(/[\d.]+ of/, 'n of')}
                className="absolute inset-x-0 truncate tabular-nums"
                style={{ color: status.tone }}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6, transition: { duration: 0.12, delay: 0 } }}
                transition={{ duration: 0.25 }}
              >
                {status.text}
              </motion.div>
            </AnimatePresence>
          </div>
          <button
            type="button"
            className="su-btn--ghost su-btn--sm mt-3"
            disabled={uploading}
            onClick={() => input.current?.click()}
          >
            <ImagePlus size={16} strokeWidth={2.2} /> {p?.kind === 'upload' ? 'Change photo' : 'Upload photo'}
          </button>
          <input
            ref={input}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) flow.handle.uploadPhoto(f);
            }}
          />
        </div>
      </div>

      <div data-rise className="su-label mt-5">
        Or pick an avatar
      </div>
      <div data-rise className="mt-2.5 flex justify-between">
        {AVATARS.map((a) => {
          const on = p?.kind === 'avatar' && p.id === a.id;
          return (
            <motion.button
              key={a.id}
              type="button"
              className="su-avatar"
              data-avatar={a.id}
              aria-label={a.label}
              aria-pressed={on}
              data-on={on ? '' : undefined}
              whileTap={{ scale: 0.92 }}
              onClick={() => flow.handle.pickAvatar(a.id)}
            >
              <img src={a.src} alt="" />
              <AnimatePresence>
                {on && (
                  <motion.span
                    key="on"
                    className="su-avatar__on"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={spring.bouncy}
                  >
                    <Check size={10} strokeWidth={3.6} color="#fff" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      <div data-rise className="mt-5">
        <PrimaryButton
          label={`Create ${roleCfg.shortLabel} account`}
          busy={flow.creating}
          onClick={flow.handle.next}
        />
      </div>
    </Pane>
  );
}
