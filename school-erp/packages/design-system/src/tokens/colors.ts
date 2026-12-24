/**
 * Shared color tokens across iOS, Android, and Web.
 * Palette: White, Soft Lavender, Deep Indigo, Electric Blue, Subtle Violet, Neutral Grey.
 */
export const colors = {
  // Brand & Primary Accents (No permanent product name assumed)
  brand: {
    deepIndigo: '#1E1B4B',
    indigo900: '#232166',
    indigo700: '#3730A3',
    electricBlue: '#4F46E5',
    electricBlueHover: '#4338CA',
    subtleViolet: '#7C3AED',
    softLavender: '#EEF2FF',
    lavenderMist: '#F5F4FF',
    lavenderBorder: '#E0E7FF',
  },

  // Surfaces
  surface: {
    canvas: '#F6F7FB',
    elevated: '#FFFFFF',
    subtle: '#F1F3FA',
    tonal: '#EEF0FB', // Android Material 3 tonal container
    frosted: 'rgba(255, 255, 255, 0.88)',
    darkConsole: '#16143A', // Super Admin accent rail
  },

  // Text & Ink
  ink: {
    primary: '#0F172A',
    secondary: '#334155',
    muted: '#64748B',
    subtle: '#94A3B8',
    onDark: '#FFFFFF',
    onDarkMuted: 'rgba(255, 255, 255, 0.78)',
  },

  // Borders & Dividers
  border: {
    hairline: '#E8EAF3',
    subtle: '#DFE3F0',
    strong: '#CBD5E1',
    focus: '#2F5BFF',
  },

  // Semantic Status Tokens
  status: {
    eligible: {
      fg: '#047857',
      bg: '#ECFDF5',
      border: '#A7F3D0',
      dot: '#10B981',
    },
    review: {
      fg: '#B45309',
      bg: '#FFFBEB',
      border: '#FDE68A',
      dot: '#F59E0B',
    },
    ineligible: {
      fg: '#BE123C',
      bg: '#FFF1F2',
      border: '#FECDD3',
      dot: '#F43F5E',
    },
    info: {
      fg: '#3730A3',
      bg: '#EEF2FF',
      border: '#C7D2FE',
      dot: '#4F46E5',
    },
    neutral: {
      fg: '#475569',
      bg: '#F1F5F9',
      border: '#E2E8F0',
      dot: '#94A3B8',
    },
  },

  // Data Visualization Series
  chart: {
    series1: '#2F5BFF',
    series2: '#7C5CFF',
    series3: '#10B981',
    series4: '#F59E0B',
    series5: '#0EA5E9',
    track: '#E8EBF6',
  },

  // Gradients (Used sparingly on hero containers only)
  gradients: {
    heroStart: '#1D1E5E',
    heroMid: '#2B44E7',
    heroEnd: '#5265FF',
    ambientTopStart: '#EEF0FF',
    ambientTopEnd: '#F6F7FB',
  },
} as const;

export type ColorTokens = typeof colors;
