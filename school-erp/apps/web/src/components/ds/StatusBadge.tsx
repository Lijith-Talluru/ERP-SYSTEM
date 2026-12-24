import React from 'react';

export type BadgeTone = 'eligible' | 'review' | 'ineligible' | 'info' | 'neutral';

interface StatusBadgeProps {
  label: string;
  tone: BadgeTone;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  eligible: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  review: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  ineligible: 'bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]',
  info: 'bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]',
  neutral: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]',
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  eligible: 'bg-[#10B981]',
  review: 'bg-[#F59E0B]',
  ineligible: 'bg-[#F43F5E]',
  info: 'bg-[#4F46E5]',
  neutral: 'bg-[#94A3B8]',
};

export function StatusBadge({ label, tone }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold leading-none whitespace-nowrap ${TONE_CLASSES[tone]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[tone]}`} />
      {label}
    </span>
  );
}
