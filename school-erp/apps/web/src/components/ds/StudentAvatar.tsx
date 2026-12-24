import React from 'react';

interface StudentAvatarProps {
  size?: number;
  className?: string;
}

export function StudentAvatar({ size = 80, className = '' }: StudentAvatarProps) {
  return (
    <div
      className={`relative shrink-0 rounded-[24px] p-[3px] bg-gradient-to-br from-[#2F5BFF]/30 via-[#7C5CFF]/25 to-white shadow-[0_16px_34px_-10px_rgba(30,27,75,0.28)] ${className}`}
      style={{ width: size, height: size }}
    >
      <div className="h-full w-full overflow-hidden rounded-[21px] bg-[#EEF0FF] ring-2 ring-white">
        <img
          src="/student-avatar.jpg"
          alt="Student profile portrait"
          className="h-full w-full object-cover"
        />
      </div>
      <span
        className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-[#10B981] ring-[2.5px] ring-white shadow-xs"
        title="Verified Student"
      />
    </div>
  );
}
