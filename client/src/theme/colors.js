// Light Theme Palette (Official doc.html Specification)
export const lightColors = {
  // Brand & Primary
  primary: '#5A4BDA',            // Deep Violet
  primaryLight: '#7B6FF0',       // Violet Light
  primaryDark: '#3A2FA6',        // Violet Dark
  
  background: '#F7F7FB',          // doc.html Background #F7F7FB
  backgroundSecondary: '#FFFFFF', // Pure white header/bars
  card: '#FFFFFF',                // Card Surface #FFFFFF
  cardSolid: '#FFFFFF',           // Solid white cards
  cardSecondary: '#F1F1F8',       // Subtle background container / pill chip
  border: '#E5E3F3',              // doc.html Border #E5E3F3
  borderActive: '#5A4BDA',        // Active border
  
  // Role Accents (doc.html Section 3.3)
  adminPrimary: '#5A4BDA',        // Super Admin (Deep Violet)
  crPrimary: '#2E90FA',           // CR (Sky Blue)
  crSecondary: '#5A4BDA',         // Primary Violet
  lrPrimary: '#EF6FA0',           // LR (Rose)
  lrSecondary: '#F48FB1',
  studentPrimary: '#9AA3AF',      // Student (Neutral Grey)
  
  // Status Colors (doc.html Section 3.1)
  success: '#2FAE66',             // Secondary / Success #2FAE66
  warning: '#E7A23A',             // Warning #E7A23A
  danger: '#E5484D',              // Danger #E5484D
  info: '#2E90FA',                // Info #2E90FA
  purple: '#5A4BDA',
  
  // Tints
  dangerTint: '#FDEEEE',
  warningTint: '#FFF7EC',
  successTint: '#EAFBF1',
  primaryTint: '#EDEBFA',
  
  // High Contrast Text Colors (doc.html Section 3.1)
  textPrimary: '#1B1F27',         // Text Primary #1B1F27
  textSecondary: '#5B6472',       // Text Secondary #5B6472
  textMuted: '#9AA3AF',           // Neutral 400 #9AA3AF
  textDark: '#1B1F27',
  
  // Overlays & Effects
  overlay: 'rgba(20, 16, 31, 0.6)',
  glassEffect: 'rgba(255, 255, 255, 0.95)',
  shadowColor: '#0F172A',
};

// Dark Theme Palette (Sleek Midnight Dark Mode)
export const darkColors = {
  // Brand & Primary
  primary: '#7B6FF0',            // Vibrant Violet for dark backgrounds
  primaryLight: '#988EF7',
  primaryDark: '#5A4BDA',
  
  background: '#0B0D14',          // Deep Midnight
  backgroundSecondary: '#121520', // Elevated containers / bars
  card: '#181C2A',                // Dark card surface
  cardSolid: '#181C2A',
  cardSecondary: '#202638',       // Pill chips / secondary boxes
  border: '#2A3147',              // Subtle dark border
  borderActive: '#7B6FF0',
  
  // Role Accents
  adminPrimary: '#7B6FF0',
  crPrimary: '#38BDF8',
  crSecondary: '#7B6FF0',
  lrPrimary: '#F472B6',
  lrSecondary: '#FB7185',
  studentPrimary: '#9CA3AF',
  
  // Status Colors
  success: '#34D399',
  warning: '#FBBF24',
  danger: '#F87171',
  info: '#38BDF8',
  purple: '#A78BFA',
  
  // Tints
  dangerTint: 'rgba(248, 113, 113, 0.15)',
  warningTint: 'rgba(251, 191, 36, 0.15)',
  successTint: 'rgba(52, 211, 153, 0.15)',
  primaryTint: 'rgba(123, 111, 240, 0.18)',
  
  // Text Colors
  textPrimary: '#F9FAFB',         // Bright white/neutral text
  textSecondary: '#9CA3AF',       // Secondary muted text
  textMuted: '#6B7280',           // Muted placeholder text
  textDark: '#FFFFFF',
  
  // Overlays & Effects
  overlay: 'rgba(0, 0, 0, 0.85)',
  glassEffect: 'rgba(24, 28, 42, 0.95)',
  shadowColor: '#000000',
};

// Default export uses light colors (doc.html compliant)
export const colors = lightColors;

export const typography = {
  fontSizes: {
    xs: 11,
    sm: 12,
    md: 14,
    lg: 18,
    xl: 24,
    xxl: 28,
    hero: 32,
  },
  fontWeights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extraBold: '800',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 24,
  xl: 32,
};
