import React from 'react';
import { BookOpen, Calculator, Code2, FlaskConical, Globe, Languages } from 'lucide-react';

interface SubjectEmblemProps {
  code: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: 'h-9 w-9 rounded-xl',
  md: 'h-11 w-11 rounded-2xl',
  lg: 'h-13 w-13 rounded-2xl',
};

const ICON_SIZE = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
};

const STYLE_MAP: Record<string, { bg: string; fg: string }> = {
  MATH: { bg: 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)', fg: '#4F46E5' },
  SCI: { bg: 'linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 100%)', fg: '#7C3AED' },
  ENG: { bg: 'linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%)', fg: '#0284C7' },
  CS: { bg: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)', fg: '#059669' },
  SST: { bg: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)', fg: '#D97706' },
  HIN: { bg: 'linear-gradient(135deg, #FDF2F8 0%, #FCE7F3 100%)', fg: '#DB2777' },
  TEL: { bg: 'linear-gradient(135deg, #ECFEFF 0%, #CFFAFE 100%)', fg: '#0E7490' },
};

export function SubjectEmblem({ code, size = 'md' }: SubjectEmblemProps) {
  const tone = STYLE_MAP[code] ?? { bg: '#EEF2FF', fg: '#3730A3' };
  const ic = ICON_SIZE[size];

  const renderIcon = () => {
    switch (code) {
      case 'MATH':
        return <Calculator className={ic} />;
      case 'SCI':
        return <FlaskConical className={ic} />;
      case 'CS':
        return <Code2 className={ic} />;
      case 'SST':
        return <Globe className={ic} />;
      case 'HIN':
      case 'TEL':
        return <Languages className={ic} />;
      default:
        return <BookOpen className={ic} />;
    }
  };

  return (
    <div
      className={`flex shrink-0 items-center justify-center border border-white shadow-sm ${SIZE_MAP[size]}`}
      style={{ background: tone.bg, color: tone.fg }}
    >
      {renderIcon()}
    </div>
  );
}
