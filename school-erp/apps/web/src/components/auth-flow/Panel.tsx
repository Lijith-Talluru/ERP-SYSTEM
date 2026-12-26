'use client';

import { AnimatePresence, motion } from 'motion/react';
import { Sparkles } from './signup-flow-icons';
import { BRAND, ERP_CARDS, FACULTY_CHIPS, PERSONA_BY_ROLE, ROLE_CONFIGS } from './data';
import { CARD_H, CARD_W, CARD_Y, PANEL_H, PANEL_W, POST_H, POST_W } from './layout';
import { ProfileCard } from './ProfileCard';
import type { SignupFlow } from './useSignupFlow';

const CONFETTI = ['#181824', '#4F46E5', '#7C3AED', '#38BDF8', '#10B981', '#EEF0FF', '#FFFFFF'];

export function Panel({ flow }: { flow: SignupFlow }) {
  const login = flow.finale === 'login';
  const persona = PERSONA_BY_ROLE[flow.role];
  const roleCfg = ROLE_CONFIGS[flow.role];
  const first = (login ? persona.name : flow.name).trim().split(/\s+/)[0] || 'there';
  const handle = login ? persona.username : flow.username;

  return (
    <div data-part="panel" className="su-panel" aria-hidden={flow.finale ? undefined : true}>
      <span className="su-panel__glow" />
      <div className="su-panel__box" style={{ width: PANEL_W, marginLeft: -PANEL_W / 2, height: PANEL_H }}>
        {/* ---- log in: role-aware Oakridge School ERP story ---- */}
        <div data-layer="login" className="absolute inset-0">
          <div data-rise className="su-glass-chip" style={{ position: 'absolute', left: 28, top: 28 }}>
            <Sparkles size={13} strokeWidth={2.4} />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={roleCfg.panelChip}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
              >
                {roleCfg.panelChip}
              </motion.span>
            </AnimatePresence>
          </div>
          <div className="absolute" style={{ left: 40, right: 40, bottom: 38 }}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.h2
                key={flow.role}
                data-rise
                className="su-display text-[33px] leading-[39px] font-bold text-white"
                style={{ letterSpacing: '-0.025em' }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                {roleCfg.panelHeadline[0]}
                <br />
                {roleCfg.panelHeadline[1]}
              </motion.h2>
            </AnimatePresence>
            <div data-rise className="mt-4 flex items-center gap-3">
              <div className="flex">
                {FACULTY_CHIPS.map((c, i) => (
                  <img
                    key={c.handle}
                    src={c.photo}
                    alt=""
                    className="size-[30px] rounded-full object-cover"
                    style={{
                      marginLeft: i ? -9 : 0,
                      boxShadow: '0 0 0 2px rgba(255,255,255,0.9)',
                      zIndex: 5 - i,
                    }}
                  />
                ))}
              </div>
              <span className="text-[13.5px] font-medium text-white/90">
                Trusted by <b className="text-white">{BRAND.members}</b> students &amp; faculty
              </span>
            </div>
            <div data-rise className="mt-5 flex gap-7 border-t border-white/15 pt-4">
              {BRAND.stats.map((s) => (
                <div key={s.label}>
                  <div className="su-display text-[19px] font-bold text-white">{s.value}</div>
                  <div className="text-[12px] text-white/75">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ---- sign up: live School ID preview ---- */}
        <div data-layer="signup" className="absolute inset-0" style={{ opacity: 0 }}>
          <div
            className="su-glass-chip"
            style={{ position: 'absolute', left: '50%', top: 28, transform: 'translateX(-50%)' }}
          >
            <span className="size-[7px] rounded-full bg-[#34D399] shadow-[0_0_0_3px_rgba(52,211,153,0.28)]" /> Live {roleCfg.shortLabel} ID preview
          </div>
          <div
            className="absolute inset-x-0 text-center text-[13.5px] font-medium text-white/85"
            style={{ top: CARD_Y + CARD_H + 34 }}
          >
            Your {roleCfg.shortLabel.toLowerCase()} portal card builds as you type.
          </div>
        </div>

        {/* ---- done: welcome takeover ---- */}
        <div data-layer="done" className="absolute inset-0" style={{ opacity: 0 }}>
          <div className="absolute text-center" style={{ left: -300, right: -300, top: 88 }}>
            <h2
              data-rise
              className="su-display text-[36px] leading-[44px] font-bold text-white"
              style={{ letterSpacing: '-0.03em' }}
            >
              {login ? `Welcome back, ${first}` : `Welcome to ${BRAND.name}, ${first}`}
            </h2>
            <p data-rise className="mt-1.5 text-[15px] font-medium text-white/85">
              {login
                ? `Opening your ${roleCfg.label} portal…`
                : `Your ${roleCfg.label} account is ready · ${BRAND.domain}/@${handle}`}
            </p>
          </div>
        </div>

        {/* ---- floating ERP highlight cards ---- */}
        <div data-part="posts" className="absolute inset-0">
          {ERP_CARDS.map((p, i) => {
            const c = FACULTY_CHIPS[p.by];
            return (
              <div
                key={p.id}
                data-post={i}
                className="su-post"
                style={{ width: POST_W, height: POST_H, zIndex: i === 2 ? 3 : 1 }}
              >
                <img src={p.src} alt="" className="su-post__img" />
                <div className="mt-2.5 truncate px-1 text-[13px] font-bold text-[#181824]">{p.title}</div>
                <div className="mt-1.5 flex items-center gap-1.5 px-1">
                  <img src={c.photo} alt="" className="size-[20px] rounded-full object-cover" />
                  <span className="flex-1 truncate text-[11.5px] text-[#64748B]">{c.name}</span>
                  <span className="rounded-full bg-[#EEF0FF] px-2 py-0.5 text-[10.5px] font-bold text-[#3730A3]">
                    {p.metric}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* ---- live school ID card ---- */}
        <div
          data-part="card-wrap"
          className="absolute"
          style={{ left: (PANEL_W - CARD_W) / 2, top: CARD_Y, zIndex: 6, opacity: 0, transformOrigin: '50% 0%' }}
        >
          <ProfileCard flow={flow} />
          <div
            data-part="confetti"
            className="pointer-events-none absolute"
            style={{ left: CARD_W / 2, top: 60, width: 0, height: 0 }}
          >
            {Array.from({ length: 42 }, (_, i) => (
              <span
                key={i}
                className="absolute"
                style={{
                  left: -5,
                  top: -5,
                  width: i % 3 ? 10 : 8,
                  height: i % 3 ? 15 : 8,
                  borderRadius: i % 3 ? 2 : 999,
                  background: CONFETTI[i % CONFETTI.length],
                  opacity: 0,
                  boxShadow: '0 1px 2px rgba(0,0,0,0.12)',
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
