/**
 * Semantic design tokens for trackmilll.
 * Fresh, energetic palette built around a confident green —
 * inspired by market-leading health apps.
 */

const colors = {
  light: {
    // Legacy aliases (kept for backward compatibility)
    text: '#141914',
    tint: '#1F9D5B',

    // Core surfaces
    background: '#F6F8F4',
    foreground: '#141914',

    // Cards / elevated surfaces
    card: '#FFFFFF',
    cardForeground: '#141914',

    // Primary action color
    primary: '#1F9D5B',
    primaryForeground: '#FFFFFF',

    // Secondary interactive surfaces
    secondary: '#E7F0E7',
    secondaryForeground: '#1C3A28',

    // Muted / subdued elements
    muted: '#ECEFEA',
    mutedForeground: '#6C756C',

    // Accent highlights
    accent: '#DFF3E7',
    accentForeground: '#14532D',

    // Over-goal / warning
    warning: '#E8930C',

    // Destructive actions
    destructive: '#DC4C3F',
    destructiveForeground: '#FFFFFF',

    // Borders and input outlines
    border: '#E2E7E0',
    input: '#E2E7E0',
  },

  dark: {
    text: '#F0F4EF',
    tint: '#3DC97F',

    background: '#101410',
    foreground: '#F0F4EF',

    card: '#1A211A',
    cardForeground: '#F0F4EF',

    primary: '#3DC97F',
    primaryForeground: '#0B130D',

    secondary: '#22301F',
    secondaryForeground: '#D6E8D9',

    muted: '#232A23',
    mutedForeground: '#93A093',

    accent: '#1D3527',
    accentForeground: '#A9E8C3',

    warning: '#F2A93B',

    destructive: '#E9695E',
    destructiveForeground: '#FFFFFF',

    border: '#2A322A',
    input: '#2A322A',
  },

  radius: 16,
};

export default colors;
