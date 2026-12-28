'use client';

import { AnimatePresence, motion } from 'motion/react';
import { BadgeCheck, ShieldCheck, Sparkles } from './signup-flow-icons';
import { spring } from './lib/tokens';
import { PERSONA_BY_ROLE, ROLE_CONFIGS } from './data';
import { SUBJECT_TEACHER_ACCOUNTS } from './service';
import { CARD_W } from './layout';
import { DrawCheck } from './parts';
import type { PortalAuthFlow } from './useSignupFlow';

export function resolveFlowPersona(flow: PortalAuthFlow) {
  const email = (flow.mode === 'parent' ? flow.parentEmail : flow.adminEmail).trim().toLowerCase();
  const matchedTeacher = SUBJECT_TEACHER_ACCOUNTS.find((t) => t.email.toLowerCase() === email);
  if (matchedTeacher) {
    return {
      name: matchedTeacher.name,
      email: matchedTeacher.email,
      username: matchedTeacher.email.split('@')[0],
      idCode: `OAK-TCH-${matchedTeacher.subjectCode}`,
      extra: matchedTeacher.subjectName,
    };
  }
  return PERSONA_BY_ROLE[flow.activeRole];
}

export function ProfileCard({ flow }: { flow: PortalAuthFlow }) {
  const persona = resolveFlowPersona(flow);
  const roleCfg = ROLE_CONFIGS[flow.activeRole];
  const email =
    flow.mode === 'parent'
      ? flow.parentEmail || persona.email
      : flow.adminEmail || persona.email;
  const final = !!flow.finale;

  return (
    <div className="su-card" data-part="card" style={{ width: CARD_W }}>
      <div className="su-card__cover">
        <span className="su-card__dots" />
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={roleCfg.badge}
            className="su-card__tag"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6, transition: { duration: 0.15 } }}
            transition={{ duration: 0.3 }}
          >
            <Sparkles size={12} strokeWidth={2.4} />
            {roleCfg.badge}
          </motion.span>
        </AnimatePresence>
      </div>

      <div className="su-card__avatar" data-part="card-avatar">
        <img src="/student-avatar.jpg" alt="" className="size-full rounded-full object-cover" />
        <AnimatePresence>
          {final && (
            <motion.span
              key="v"
              className="su-card__verified"
              initial={{ scale: 0, rotate: -40 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ ...spring.bouncy, delay: 0.7 }}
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
          {persona.name}
        </div>

        <div className="mt-1 flex h-[20px] items-center gap-1.5 text-[14px] font-medium text-[#181824]">
          <span>@{persona.username}</span>
          <span className="su-badge su-badge--ok su-badge--sm">
            <DrawCheck size={10} color="#fff" width={3.8} />
          </span>
        </div>

        <div className="mt-2.5 flex h-[18px] items-center gap-1.5 text-[12px]" style={{ color: 'var(--ink-3)' }}>
          <span className="su-badge su-badge--ok su-badge--sm">
            <DrawCheck size={10} color="#fff" width={3.8} />
          </span>
          <span className="truncate">{email}</span>
        </div>

        <div className="su-card__stats text-center">
          <div>
            <div className="su-display text-[13px] font-bold text-[#181824] truncate">{persona.idCode}</div>
            <div className="text-[11px] font-medium text-[#64748B]">{roleCfg.idLabel}</div>
          </div>
          <div>
            <div className="su-display text-[13px] font-bold text-[#4F46E5] truncate">{persona.extra}</div>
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
