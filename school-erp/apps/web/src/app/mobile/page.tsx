'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MobileDevicePreview } from '@/components/MobileDevicePreview';

export default function MobileShowcasePage() {
  const [platform, setPlatform] = useState<'ios' | 'android'>('ios');
  return (
    <div className="min-h-screen aurora-canvas flex flex-col items-center justify-center p-6 gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Link
          href="/"
          className="rounded-full bg-white/85 px-4 py-1.5 text-xs font-bold text-[#181824] shadow-xs border border-white hover:bg-white transition"
        >
          ← Home
        </Link>
        <div className="flex items-center gap-1 rounded-full bg-white/85 p-1 shadow-xs border border-white">
          {(['ios', 'android'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPlatform(p)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                platform === p ? 'bg-[#181824] text-white' : 'text-slate-600'
              }`}
            >
              {p === 'ios' ? 'iOS Preview' : 'Android Preview'}
            </button>
          ))}
        </div>
        <Link
          href="/login"
          className="rounded-full bg-[#181824] px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#27253B] transition"
        >
          Login Portal
        </Link>
      </div>
      <MobileDevicePreview platform={platform} />
    </div>
  );
}
