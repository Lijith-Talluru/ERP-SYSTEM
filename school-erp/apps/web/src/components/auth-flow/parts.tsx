'use client';

import { useRef, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AbstractLogoMark } from '../ds/AbstractLogoMark';
import { Check, X } from './signup-flow-icons';
import { spring } from './lib/tokens';
import { ROLE_CONFIGS, ROLE_ORDER } from './data';
import type { FieldId, Mode, SignupFlow } from './useSignupFlow';

const swap = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10, transition: { duration: 0.15, delay: 0 } },
  transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] as const },
};

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <AbstractLogoMark size={30} />
      <div className="leading-none">
        <div className="su-display text-[15px] font-bold tracking-tight text-[#181824]">Oakridge ERP</div>
        <div className="text-[10.5px] font-semibold text-[#64748B]">School Portal</div>
      </div>
    </div>
  );
}

export function RoleSelector({ flow, scope }: { flow: SignupFlow; scope: 'login' | 'signup' }) {
  return (
    <div className="su-roles" role="group" aria-label="Select ERP role">
      {ROLE_ORDER.map((r) => {
        const active = flow.role === r;
        const cfg = ROLE_CONFIGS[r];
        return (
          <button
            key={r}
            type="button"
            className="su-role-btn"
            data-active={active ? '' : undefined}
            onClick={() => flow.switchRole(r)}
          >
            {active && (
              <motion.span
                layoutId={`role-pill-${scope}`}
                className="su-role-pill"
                transition={spring.snappy}
              />
            )}
            {cfg.shortLabel}
          </button>
        );
      })}
    </div>
  );
}

export function RoleOptionChips({ flow }: { flow: SignupFlow }) {
  const cfg = ROLE_CONFIGS[flow.role];
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={flow.role}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-1.5"
      >
        <div className="su-label">{cfg.extraLabel}</div>
        <div className="su-chip-row">
          {cfg.extraOptions.map((opt) => {
            const active = flow.extraOption === opt;
            return (
              <button
                key={opt}
                type="button"
                className="su-chip"
                data-active={active ? '' : undefined}
                onClick={() => flow.setExtraOption(opt)}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export function RollText({ text, className, style }: { text: string; className?: string; style?: CSSProperties }) {
  return (
    <span className={`relative block overflow-hidden ${className ?? ''}`} style={style}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          className="block whitespace-nowrap"
          initial={{ y: '90%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-90%', opacity: 0, transition: { duration: 0.18, delay: 0 } }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Spinner({ size = 18, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      animate={{ rotate: 360 }}
      transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
      aria-hidden
    >
      <circle cx="12" cy="12" r="9" stroke={color} strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke={color} strokeWidth="3" strokeLinecap="round" />
    </motion.svg>
  );
}

export function DrawCheck({
  size = 16,
  color = 'currentColor',
  width = 3,
  delay = 0.05,
}: {
  size?: number;
  color?: string;
  width?: number;
  delay?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <motion.path
        d="M5 12.5l4.5 4.5L19 7.5"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.42, delay, ease: [0.65, 0, 0.35, 1] }}
      />
    </svg>
  );
}

export function ModeSwitch({ flow }: { flow: SignupFlow }) {
  const opts: { id: Mode; label: string }[] = [
    { id: 'login', label: 'Log in' },
    { id: 'signup', label: 'Sign up' },
  ];
  return (
    <div className="su-switch" role="tablist" aria-label="Log in or sign up">
      <motion.span
        className="su-switch__pill"
        initial={false}
        animate={{ x: flow.mode === 'login' ? 0 : '100%' }}
        transition={spring.snappy}
      />
      {opts.map((o) => (
        <button
          key={o.id}
          type="button"
          role="tab"
          aria-selected={flow.mode === o.id}
          className="su-switch__opt"
          style={{ color: flow.mode === o.id ? 'var(--ink)' : 'var(--ink-3)' }}
          onClick={() => flow.handle.toggle(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Field({
  flow,
  id,
  label,
  value,
  type = 'text',
  secret,
  prefix,
  right,
  autoComplete,
  error,
}: {
  flow: SignupFlow;
  id: FieldId;
  label: string;
  value: string;
  type?: string;
  secret?: boolean;
  prefix?: string;
  right?: ReactNode;
  autoComplete?: string;
  error?: string;
}) {
  const focused = flow.focus === id && !flow.finale;
  const up = focused || value.length > 0 || !!prefix;
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div
      className="su-field"
      data-part={`field-${id}`}
      data-focus={focused ? '' : undefined}
      data-error={error ? '' : undefined}
      onPointerDown={() => {
        flow.setFocus(id);
        requestAnimationFrame(() => inputRef.current?.focus());
      }}
    >
      <motion.label
        htmlFor={`su-${id}`}
        className="su-field__label"
        initial={false}
        animate={{
          y: up ? -11 : 0,
          scale: up ? 0.78 : 1,
          color: error ? 'var(--bad)' : focused ? 'var(--accent)' : 'var(--ink-3)',
        }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={error ?? label} className="block whitespace-nowrap" {...swap}>
            {error ?? label}
          </motion.span>
        </AnimatePresence>
      </motion.label>
      <div className="su-field__line" style={{ opacity: up ? 1 : 0 }}>
        {prefix && <span className="su-field__prefix">{prefix}</span>}
        <span className="relative flex min-w-0 flex-1 items-center">
          <input
            ref={inputRef}
            id={`su-${id}`}
            type={type}
            value={value}
            autoComplete={autoComplete}
            spellCheck={false}
            className="su-field__input"
            style={secret ? ({ WebkitTextSecurity: 'disc' } as CSSProperties) : undefined}
            onFocus={() => flow.setFocus(id)}
            onBlur={() => flow.focus === id && flow.setFocus(null)}
            onChange={(e) => flow.setValue(id, e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && flow.handle.next()}
          />
          <span
            aria-hidden
            className="su-field__mirror"
            style={secret ? ({ WebkitTextSecurity: 'disc' } as CSSProperties) : undefined}
          >
            <span style={{ visibility: 'hidden' }}>{value}</span>
            {focused && <span className="su-caret" />}
          </span>
        </span>
      </div>
      {right && <div className="su-field__right">{right}</div>}
    </div>
  );
}

export function PrimaryButton({
  label,
  busy,
  done,
  onClick,
  icon,
}: {
  label: string;
  busy?: boolean;
  done?: boolean;
  onClick: () => void;
  icon?: ReactNode;
}) {
  const state = done ? 'done' : busy ? 'busy' : 'idle';
  return (
    <motion.button
      type="button"
      className="su-btn"
      data-state={state}
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      aria-busy={busy}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {state === 'busy' ? (
          <motion.span key="busy" className="flex items-center gap-2" {...swap}>
            <Spinner color="#fff" />
          </motion.span>
        ) : state === 'done' ? (
          <motion.span key="done" className="flex items-center gap-2" {...swap}>
            <DrawCheck size={20} color="#fff" />
          </motion.span>
        ) : (
          <motion.span key={label} className="flex items-center gap-2" {...swap}>
            {label}
            {icon}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

export function Stepper({ index, labels }: { index: number; labels: string[] }) {
  return (
    <div
      className="grid gap-2.5"
      style={{ gridTemplateColumns: `repeat(${labels.length}, 1fr)` }}
      aria-label={`Step ${Math.min(index + 1, labels.length)} of ${labels.length}`}
    >
      {labels.map((label, i) => {
        const done = i < index;
        const active = i === index;
        return (
          <div key={label} className="flex flex-col gap-1.5">
            <div className="su-step__track">
              <motion.span
                className="su-step__fill"
                initial={false}
                animate={{ scaleX: done ? 1 : active ? 0.55 : 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <div className="flex items-center gap-1.5">
              <AnimatePresence initial={false}>
                {done && (
                  <motion.span
                    key="ok"
                    className="su-step__ok"
                    initial={{ width: 0, scale: 0 }}
                    animate={{ width: 16, scale: 1 }}
                    exit={{ width: 0, scale: 0 }}
                    transition={spring.bouncy}
                  >
                    <Check size={10} strokeWidth={3.5} color="#fff" />
                  </motion.span>
                )}
              </AnimatePresence>
              <span
                className="text-[11.5px] font-semibold"
                style={{ color: done || active ? 'var(--ink)' : 'var(--ink-3)' }}
              >
                {label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function UsernameField({ flow }: { flow: SignupFlow }) {
  const s = flow.uStatus;
  return (
    <Field
      flow={flow}
      id="username"
      label="Portal handle"
      value={flow.username}
      prefix="@"
      autoComplete="username"
      error={flow.errors.username}
      right={
        <AnimatePresence mode="popLayout" initial={false}>
          {s === 'checking' && (
            <motion.span key="c" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }}>
              <Spinner size={16} color="var(--accent)" />
            </motion.span>
          )}
          {s === 'available' && (
            <motion.span key="a" className="su-badge su-badge--ok" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring.bouncy}>
              <DrawCheck size={13} color="#fff" width={3.4} />
            </motion.span>
          )}
          {(s === 'taken' || s === 'invalid') && (
            <motion.span key="t" className="su-badge su-badge--bad" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring.bouncy}>
              <X size={12} strokeWidth={3.2} />
            </motion.span>
          )}
        </AnimatePresence>
      }
    />
  );
}

export function UsernameStatus({ flow }: { flow: SignupFlow }) {
  const s = flow.uStatus;
  const msg =
    s === 'checking'
      ? { k: 'c', text: 'Checking availability…', tone: 'var(--ink-3)' }
      : s === 'available'
        ? { k: 'a', text: `@${flow.username} is available`, tone: 'var(--good-ink)' }
        : s === 'taken'
          ? { k: 't', text: 'Already in use — try:', tone: 'var(--bad)' }
          : s === 'invalid'
            ? { k: 'i', text: 'Use 3–20 letters, numbers, . or _', tone: 'var(--bad)' }
            : null;
  return (
    <div className="flex min-h-[20px] flex-wrap items-center gap-1.5 text-[12px]">
      <AnimatePresence mode="popLayout" initial={false}>
        {msg && (
          <motion.span
            key={msg.k}
            className="font-medium"
            style={{ color: msg.tone }}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
          >
            {msg.text}
          </motion.span>
        )}
      </AnimatePresence>
      {s === 'taken' &&
        flow.suggestions.map((u) => (
          <button
            key={u}
            type="button"
            onClick={() => flow.handle.pickSuggestion(u)}
            className="rounded-full bg-[#EEF0FF] px-2.5 py-0.5 text-[11.5px] font-bold text-[#3730A3] hover:bg-[#E0E7FF]"
          >
            @{u}
          </button>
        ))}
    </div>
  );
}

export function OtpBoxes({ flow }: { flow: SignupFlow }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const focused = flow.focus === 'code' && !flow.finale;
  const active = Math.min(flow.code.length, 5);
  return (
    <div
      data-part="otp"
      data-wrong={flow.codeStatus === 'wrong' ? '' : undefined}
      className="relative flex justify-between gap-2"
      onPointerDown={() => {
        flow.setFocus('code');
        requestAnimationFrame(() => inputRef.current?.focus());
      }}
    >
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label="6-digit verification code"
        value={flow.code}
        onFocus={() => flow.setFocus('code')}
        onBlur={() => flow.focus === 'code' && flow.setFocus(null)}
        onChange={(e) => flow.setValue('code', e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && flow.handle.next()}
        className="su-sr"
      />
      {Array.from({ length: 6 }, (_, i) => {
        const ch = flow.code[i];
        const isActive = focused && i === active;
        return (
          <div
            key={i}
            data-otp-box
            data-filled={ch ? '' : undefined}
            data-active={isActive ? '' : undefined}
            className="su-otp su-display"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {ch ? (
                <motion.span
                  key={ch}
                  initial={{ y: 10, opacity: 0, scale: 0.7 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={spring.snappy}
                >
                  {ch}
                </motion.span>
              ) : isActive ? (
                <span className="su-caret su-caret--otp" />
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

export function MailToast({ flow, code }: { flow: SignupFlow; code: string }) {
  return (
    <AnimatePresence>
      {flow.toast && (
        <motion.div
          role="button"
          tabIndex={0}
          className="su-toast"
          initial={{ opacity: 0, y: -24, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.96 }}
          transition={spring.smooth}
          onClick={() => {
            if (flow.otpRef.current) {
              flow.otpRef.current.paste(code);
            } else {
              flow.setValue('code', code);
            }
            flow.setToast(false);
          }}
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#181824] text-white font-bold">
            OE
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between text-[12px] font-bold text-[#181824]">
              <span>Oakridge Verification</span>
              <span className="text-[11px] font-medium text-[#64748B]">now</span>
            </div>
            <div className="truncate text-[12.5px] text-[#475569]">
              Your code is <b className="font-extrabold text-[#4F46E5]">{code}</b> (click to autofill)
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
