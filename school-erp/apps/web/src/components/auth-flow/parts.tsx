'use client';

import { useRef, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AbstractLogoMark } from '../ds/AbstractLogoMark';
import { spring } from './lib/tokens';
import type { AdminSubRole, FieldId, ParentSubRole, PortalAuthFlow, PortalMode } from './useSignupFlow';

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

export function ModeSwitch({ flow }: { flow: PortalAuthFlow }) {
  const opts: { id: PortalMode; label: string }[] = [
    { id: 'parent', label: 'Parent / Teacher' },
    { id: 'admin', label: 'Admin / Principal' },
  ];
  return (
    <div className="su-switch" role="tablist" aria-label="Portal login mode">
      <motion.span
        className="su-switch__pill"
        initial={false}
        animate={{ x: flow.mode === 'parent' ? 0 : '100%' }}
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
          onClick={() => flow.toggleMode(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function ParentRoleSwitch({ flow }: { flow: PortalAuthFlow }) {
  const opts: { id: ParentSubRole; label: string }[] = [
    { id: 'parent', label: 'Parent' },
    { id: 'teacher', label: 'Teacher' },
  ];
  return (
    <div
      className="relative grid grid-cols-2 rounded-full bg-[#F4F5FB] p-1"
      style={{ boxShadow: 'inset 0 0 0 1px rgba(24,24,36,0.06)' }}
      role="group"
      aria-label="Select Parent or Teacher"
    >
      {opts.map((o) => {
        const active = flow.parentRole === o.id;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => flow.switchParentRole(o.id)}
            className={`relative z-10 h-8 rounded-full text-[12px] font-bold transition-colors cursor-pointer ${
              active ? 'text-white' : 'text-[#475569] hover:text-[#181824]'
            }`}
          >
            {active && (
              <motion.span
                layoutId="parent-subrole-pill"
                className="su-role-pill"
                transition={spring.snappy}
              />
            )}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function AdminRoleSwitch({ flow }: { flow: PortalAuthFlow }) {
  const opts: { id: AdminSubRole; label: string }[] = [
    { id: 'admin', label: 'Admin (Teacher)' },
    { id: 'super_admin', label: 'Principal' },
  ];
  return (
    <div
      className="relative grid grid-cols-2 rounded-full bg-[#F4F5FB] p-1"
      style={{ boxShadow: 'inset 0 0 0 1px rgba(24,24,36,0.06)' }}
      role="group"
      aria-label="Select Admin level"
    >
      {opts.map((o) => {
        const active = flow.adminRole === o.id;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => flow.switchAdminRole(o.id)}
            className={`relative z-10 h-8 rounded-full text-[12px] font-bold transition-colors cursor-pointer ${
              active ? 'text-white' : 'text-[#475569] hover:text-[#181824]'
            }`}
          >
            {active && (
              <motion.span
                layoutId="admin-subrole-pill"
                className="su-role-pill"
                transition={spring.snappy}
              />
            )}
            {o.label}
          </button>
        );
      })}
    </div>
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

export function Field({
  flow,
  id,
  label,
  value,
  type = 'text',
  secret,
  right,
  autoComplete,
  error,
}: {
  flow: PortalAuthFlow;
  id: FieldId;
  label: string;
  value: string;
  type?: string;
  secret?: boolean;
  right?: ReactNode;
  autoComplete?: string;
  error?: string;
}) {
  const focused = flow.focus === id && !flow.finale;
  const up = focused || value.length > 0;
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
            onKeyDown={(e) => e.key === 'Enter' && flow.next()}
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

export function MailToast({ flow, code }: { flow: PortalAuthFlow; code: string }) {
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
            flow.otpRef.current?.paste(code);
            flow.setToast(false);
          }}
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#181824] text-white font-bold">
            OE
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between text-[12px] font-bold text-[#181824]">
              <span>Password Reset OTP</span>
              <span className="text-[11px] font-medium text-[#64748B]">now</span>
            </div>
            <div className="truncate text-[12.5px] text-[#475569]">
              Code <b className="font-extrabold text-[#4F46E5]">{code}</b> (click to autofill)
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
