/**
 * Lightweight, performant motion presets across platforms.
 */
export const motion = {
  duration: {
    instant: 120,
    fast: 180,
    normal: 260,
    counter: 650,
    skeletonPulse: 1300,
  },
  easing: {
    standardWeb: 'cubic-bezier(0.22, 1, 0.36, 1)',
    springPressScale: 0.975,
  },
} as const;
