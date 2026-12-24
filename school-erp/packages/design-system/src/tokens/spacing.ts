/**
 * Shared spacing, radii, layout, and elevation tokens.
 */
export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const;

export const radii = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  '2xl': 28,
  pill: 9999,
} as const;

export const layout = {
  webSidebarExpanded: 248,
  webSidebarCollapsed: 76,
  webTopBarHeight: 68,
  webMaxWidth: 1440,
  mobileHorizontalPadding: 18,
  iosTabBarHeight: 82,
  androidNavBarHeight: 80,
} as const;

export const shadows = {
  cardWeb: '0 8px 24px -8px rgba(30, 27, 75, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04)',
  cardHoverWeb: '0 14px 32px -10px rgba(47, 91, 255, 0.16), 0 2px 6px rgba(15, 23, 42, 0.05)',
  heroWeb: '0 18px 40px -14px rgba(47, 91, 255, 0.38)',
  floatingWeb: '0 20px 44px -12px rgba(15, 23, 42, 0.16)',

  // React Native cross-platform shadow presets
  cardNative: {
    shadowColor: '#1E1B4B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 16,
    elevation: 3,
  },
  heroNative: {
    shadowColor: '#2F5BFF',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.28,
    shadowRadius: 22,
    elevation: 8,
  },
  tabBarNative: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 14,
    elevation: 10,
  },
} as const;
