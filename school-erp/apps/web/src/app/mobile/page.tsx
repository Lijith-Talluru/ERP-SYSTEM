'use client';

import React, { useState } from 'react';
import { MobileDevicePreview } from '@/components/MobileDevicePreview';

export default function MobileShowcasePage() {
  const [platform, setPlatform] = useState<'ios' | 'android'>('ios');
  return (
    <div className="min-h-screen aurora-canvas flex flex-col items-center justify-center p-6 gap-4">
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
      <MobileDevicePreview platform={platform} />
    </div>
  );
}
