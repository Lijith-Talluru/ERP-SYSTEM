/**
 * Shared typography scale across Web, iOS, and Android.
 * Uses geometric sans stacks + tabular figures for metrics and counters.
 */
export const typography = {
  fontFamily: {
    webSans:
      '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    webMono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    iosSans: 'System',
    androidSans: 'sans-serif',
  },

  scale: {
    heroNumber: {
      fontSize: 52,
      lineHeight: 54,
      fontWeight: '800' as const,
      letterSpacing: -1.8,
    },
    kpiNumber: {
      fontSize: 32,
      lineHeight: 38,
      fontWeight: '700' as const,
      letterSpacing: -0.9,
    },
    h1: {
      fontSize: 28,
      lineHeight: 34,
      fontWeight: '700' as const,
      letterSpacing: -0.6,
    },
    h2: {
      fontSize: 22,
      lineHeight: 28,
      fontWeight: '700' as const,
      letterSpacing: -0.4,
    },
    h3: {
      fontSize: 18,
      lineHeight: 24,
      fontWeight: '600' as const,
      letterSpacing: -0.25,
    },
    cardTitle: {
      fontSize: 16,
      lineHeight: 22,
      fontWeight: '600' as const,
      letterSpacing: -0.15,
    },
    body: {
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '400' as const,
      letterSpacing: 0,
    },
    bodyMedium: {
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '500' as const,
      letterSpacing: 0,
    },
    caption: {
      fontSize: 12,
      lineHeight: 16,
      fontWeight: '500' as const,
      letterSpacing: 0.1,
    },
    micro: {
      fontSize: 11,
      lineHeight: 14,
      fontWeight: '600' as const,
      letterSpacing: 0.3,
    },
  },
} as const;

export type TypographyTokens = typeof typography;
