'use client';

import { AnimatePresence, motion } from 'motion/react';
import { BadgeCheck, Camera, Lock, ShieldCheck, Sparkles } from './signup-flow-icons';
import { spring } from './lib/tokens';
import { PERSONA_BY_ROLE, ROLE_CONFIGS } from './data';
import { CARD_W } from './layout';
import { DrawCheck } from './parts';
import type { SignupFlow } from './useSignupFlow';

function Typed({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ y: 7, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          {ch === ' ' ? '\u00a0' : ch}
        </motion.span>
      ))}
    </>
  );
}

function Skeleton({ w, h = 12 }: { w: number; h?: number }) {
  return (
    <motion.span
      className="su-skel"
      style={{ width: w, height: h }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
    />
  );
}

const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0]!.toUpperCase())
    .slice(0, 2)
    .join('');

export function ProfileCard({ flow }: { flow: SignupFlow }) {
  const login = flow.finale === 'login';
  const persona = PERSONA_BY_ROLE[flow.role];
  const roleCfg = ROLE_CONFIGS[flow.role];
  const name = login ? persona.name : flow.name;
  const email = login ? flow.loginEmail || persona.email : flow.email;
  const username = login ? persona.username : flow.username;
  const idCode = login ? persona.idCode : flow.idCode;
  const extra = login ? persona.extra : flow.extraOption;
  const photo = flow.cardPhoto;
  const final = !!flow.finale;
  const uState = login ? 'available' : flow.uStatus;
  const verified = login || flow.emailVerified;
  const initials = initialsOf(name);
  const handleTone =
    uState === 'available'
      ? 'var(--ink)'
      : uState === 'taken' || uState === 'invalid'
        ? 'var(--bad)'
        : 'var(--ink-3)';

  return (
    <div className="su-card" data-part="card" style={{ width: CARD_W }}>
      <div className="su-card__cover">
        <span className="su-card__dots" />
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={final ? roleCfg.badge : `preview-${roleCfg.badge}`}
            className="su-card__tag"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6, transition: { duration: 0.15, delay: 0 } }}
            transition={{ duration: 0.3 }}
          >
            <Sparkles size={12} strokeWidth={2.4} />
            {final ? roleCfg.badge : `Preview · ${roleCfg.shortLabel}`}
          </motion.span>
        </AnimatePresence>
      </div>

      <div className="su-card__avatar" data-part="card-avatar">
        <AnimatePresence mode="popLayout" initial={false}>
          {photo ? (
            <motion.img
              key={photo}
              src={photo}
              alt=""
              className="size-full rounded-full object-cover"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={spring.bouncy}
            />
          ) : initials ? (
            <motion.span
              key="ini"
              className="su-card__initials su-display"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0, transition: { duration: 0.15 } }}
              transition={spring.bouncy}
            >
              {initials}
            </motion.span>
          ) : (
            <motion.span
              key="ph"
              className="su-card__placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
            >
              <Camera size={24} strokeWidth={2} />
            </motion.span>
          )}
        </AnimatePresence>
        {photo && (
          <motion.span
            key={`ring-${photo}`}
            className="su-card__ring"
            initial={{ scale: 1, opacity: 0.8 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
          />
        )}
        <AnimatePresence>
          {final && (
            <motion.span
              key="v"
              className="su-card__verified"
              initial={{ scale: 0, rotate: -40 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ ...spring.bouncy, delay: 0.95 }}
            >
              <BadgeCheck size={22} strokeWidth={2.2} fill="#181824" color="#fff" />
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <div className="su-card__body">
        <div
          className="su-display flex h-[28px] items-center text-[21px] leading-[28px] font-bold text-[#181824]"
          style={{ letterSpacing: '-0.02em' }}
        >
          <AnimatePresence initial={false}>
            {name ? <Typed key="n" text={name} /> : <Skeleton key="s" w={170} h={16} />}
          </AnimatePresence>
        </div>

        <div className="mt-1 flex h-[20px] items-center gap-1.5 text-[14px] font-medium" style={{ color: handleTone }}>
          <AnimatePresence initial={false}>
            {username ? (
              <motion.span key="u" className="flex items-center gap-1.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <span>
                  @<Typed text={username} />
                </span>
                <AnimatePresence mode="popLayout">
                  {uState === 'available' && (
                    <motion.span
                      key={`ok-${username}`}
                      className="su-badge su-badge--ok su-badge--sm"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      transition={spring.bouncy}
                    >
                      <DrawCheck size={10} color="#fff" width={3.8} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.span>
            ) : (
              <Skeleton key="s" w={110} />
            )}
          </AnimatePresence>
        </div>

        <div className="mt-2.5 flex h-[18px] items-center gap-1.5 text-[12px]" style={{ color: 'var(--ink-3)' }}>
          <AnimatePresence initial={false}>
            {email ? (
              <motion.span key="e" className="flex items-center gap-1.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <AnimatePresence mode="popLayout" initial={false}>
                  {verified ? (
                    <motion.span
                      key="v"
                      className="su-badge su-badge--ok su-badge--sm"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={spring.bouncy}
                    >
                      <DrawCheck size={10} color="#fff" width={3.8} />
                    </motion.span>
                  ) : (
                    <motion.span key="l" className="flex items-center" style={{ color: 'var(--ink-3)' }} exit={{ scale: 0.6, opacity: 0 }}>
                      <Lock size={12} strokeWidth={2.3} />
                    </motion.span>
                  )}
                </AnimatePresence>
                <span className="truncate">{email}</span>
              </motion.span>
            ) : (
              <Skeleton key="s" w={145} h={10} />
            )}
          </AnimatePresence>
        </div>

        <div className="su-card__stats text-center">
          <div>
            <div className="su-display text-[13px] font-bold text-[#181824] truncate">{idCode || '—'}</div>
            <div className="text-[11px] font-medium text-[#64748B]">{roleCfg.idLabel}</div>
          </div>
          <div>
            <div className="su-display text-[13px] font-bold text-[#4F46E5] truncate">{extra}</div>
            <div className="text-[11px] font-medium text-[#64748B]">{roleCfg.extraLabel}</div>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-1 su-display text-[13px] font-bold text-[#047857]">
              <ShieldCheck size={14} strokeWidth={2.4} />
              Active
            </div>
            <div className="text-[11px] font-medium text-[#64748B]">2026–27</div>
          </div>
        </div>
      </div>
      <div data-part="sheen" className="su-card__sheen" />
    </div>
  );
}
