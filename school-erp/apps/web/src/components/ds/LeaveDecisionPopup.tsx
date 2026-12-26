'use client';

import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BellRing, CheckCircle2, Clock, X, XCircle } from 'lucide-react';
import { useSchoolErp } from '@/lib/SchoolErpContext';

export const LEAVE_MODIFY_WINDOW_MS = 15 * 60 * 1000;

export function getLeaveModifyRemainingMin(reviewedAt?: number): number {
  if (!reviewedAt) return 0;
  const remaining = LEAVE_MODIFY_WINDOW_MS - (Date.now() - reviewedAt);
  if (remaining <= 0) return 0;
  return Math.ceil(remaining / 60000);
}

export function LeaveDecisionPopup() {
  const { lastLeaveDecision, dismissLeaveDecision } = useSchoolErp();

  useEffect(() => {
    if (!lastLeaveDecision) return;
    const timer = window.setTimeout(dismissLeaveDecision, 6000);
    return () => window.clearTimeout(timer);
  }, [lastLeaveDecision, dismissLeaveDecision]);

  const kind = lastLeaveDecision?.kind ?? 'decision';
  const approved = lastLeaveDecision?.status === 'approved';
  const isApplied = kind === 'applied';
  const isReminder = kind === 'reminder';

  const heading = isApplied
    ? 'New Leave Applied'
    : isReminder
      ? 'Leave Reminder (4h Prior)'
      : approved
        ? 'Leave Approved'
        : 'Leave Rejected';

  return (
    <AnimatePresence>
      {lastLeaveDecision && (
        <motion.div
          key={`${lastLeaveDecision.id}-${lastLeaveDecision.reviewedAt}-${kind}`}
          initial={{ opacity: 0, y: -24, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.96 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed right-5 top-5 z-50 w-[360px] max-w-[calc(100vw-2.5rem)] rounded-2xl border bg-white/95 p-4 shadow-[0_24px_50px_-16px_rgba(24,24,36,0.32)] backdrop-blur-xl"
          style={{
            borderColor: isApplied || isReminder ? '#C7D2FE' : approved ? '#A7F3D0' : '#FECDD3',
          }}
          role="alert"
        >
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                isApplied || isReminder
                  ? 'bg-[#EEF0FF] text-[#4F46E5]'
                  : approved
                    ? 'bg-emerald-50 text-emerald-600'
                    : 'bg-rose-50 text-rose-600'
              }`}
            >
              {isApplied || isReminder ? (
                <BellRing className="h-5 w-5" />
              ) : approved ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <XCircle className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#181824]">
                  {heading}
                </span>
                <button
                  type="button"
                  onClick={dismissLeaveDecision}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Dismiss notification"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-0.5 text-xs font-bold text-[#181824]">
                {lastLeaveDecision.requesterName} ({lastLeaveDecision.requesterRole})
              </p>
              <p className="mt-0.5 text-[11.5px] text-slate-600">
                {lastLeaveDecision.fromDate} → {lastLeaveDecision.toDate} · {lastLeaveDecision.reviewedBy}
              </p>
              {!isApplied && !isReminder && (
                <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#EEF0FF] px-2.5 py-0.5 text-[10.5px] font-bold text-[#3730A3]">
                  <Clock className="h-3 w-3" />
                  Modifiable for 15 mins
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
