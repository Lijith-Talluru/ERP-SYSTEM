import React from 'react';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

interface IconProps {
  size?: number;
  color?: string;
}

export function BellIcon({ size = 18, color = '#0F172A' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M18 8A6 6 0 0 0 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M13.73 21A2 2 0 0 1 10.27 21"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function HomeIcon({ size = 20, color = '#64748B' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 9.5L12 3L21 9.5V20A1 1 0 0 1 20 21H15V14H9V21H4A1 1 0 0 1 3 20V9.5Z"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function BriefcaseIcon({ size = 18, color = '#64748B' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="2" y="7" width="20" height="14" rx="2.5" stroke={color} strokeWidth="2" />
      <Path d="M16 21V5A2 2 0 0 0 14 3H10A2 2 0 0 0 8 5V21" stroke={color} strokeWidth="2" />
    </Svg>
  );
}

export function ActivityIcon({ size = 20, color = '#64748B' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="4" y="4" width="16" height="16" rx="3" stroke={color} strokeWidth="2" />
      <Path d="M8 9H16M8 13H16M8 17H12" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

export function UserIcon({ size = 20, color = '#64748B' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8" r="4" stroke={color} strokeWidth="2" />
      <Path
        d="M4 20C4 16.69 7.58 14 12 14C16.42 14 20 16.69 20 20"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function SearchIcon({ size = 18, color = '#2F5BFF' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="11" cy="11" r="7" stroke={color} strokeWidth="2" />
      <Path d="M20 20L16.5 16.5" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

export function FolderIcon({ size = 18, color = '#2F5BFF' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 7A2 2 0 0 1 5 5H9.5L11.5 7.5H19A2 2 0 0 1 21 9.5V18A2 2 0 0 1 19 20H5A2 2 0 0 1 3 18V7Z"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CalendarIcon({ size = 14, color = '#2F5BFF' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="5" width="18" height="16" rx="2.5" stroke={color} strokeWidth="2" />
      <Path d="M16 3V7M8 3V7M3 10H21" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

export function HeroBriefcaseVector({ size = 60 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 96 96" fill="none">
      <Defs>
        <LinearGradient id="mCaseBody" x1="16" y1="26" x2="80" y2="82" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#8B9BFF" />
          <Stop offset="0.55" stopColor="#5D6BFA" />
          <Stop offset="1" stopColor="#3B42D6" />
        </LinearGradient>
        <LinearGradient id="mCaseFlap" x1="20" y1="26" x2="76" y2="56" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#B8C3FF" />
          <Stop offset="1" stopColor="#6B79FC" />
        </LinearGradient>
      </Defs>
      <Ellipse cx="48" cy="84" rx="28" ry="5" fill="#10154B" fillOpacity="0.28" />
      <Path
        d="M36 30V24C36 20.69 38.69 18 42 18H54C57.31 18 60 20.69 60 24V30"
        stroke="#C7D2FE"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <Rect x="14" y="30" width="68" height="48" rx="14" fill="url(#mCaseBody)" />
      <Path
        d="M14 42C14 35.37 19.37 30 26 30H70C76.63 30 82 35.37 82 42V45C82 49.42 78.42 53 74 53H22C17.58 53 14 49.42 14 45V42Z"
        fill="url(#mCaseFlap)"
      />
      <Rect x="43" y="48" width="10" height="10" rx="3.5" fill="#E0E7FF" />
    </Svg>
  );
}
