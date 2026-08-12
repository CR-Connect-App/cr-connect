// Clean, minimal, modern Light Theme Palette
export const lightColors = {
  // Brand & Primary
  primary: '#6C4DFF',            // Primary Purple

  // Backgrounds & Surfaces
  background: '#FAFAFA',          // Main App Background
  surface: '#FFFFFF',             // Card / Container Surface
  card: '#FFFFFF',                // Alias for backwards compatibility
  cardSolid: '#FFFFFF',           // Alias for backwards compatibility
  
  // Borders
  border: '#EAEAEA',              // Subtle borders
  borderActive: '#6C4DFF',        // Active focus border
  
  // Text Colors
  textPrimary: '#18181B',         // Dark text (Headings/Body)
  textSecondary: '#71717A',       // Secondary text
  textMuted: '#A1A1AA',           // Muted / Placeholder text
  
  // Status Colors
  danger: '#DC2626',              // Error / Destructive
  success: '#10B981',             // Success green (minimal use)
  warning: '#F59E0B',             // Warning orange (minimal use)

  // Unified role colors (removing rainbow colors)
  adminPrimary: '#6C4DFF',
  crPrimary: '#6C4DFF',
  lrPrimary: '#6C4DFF',
  studentPrimary: '#6C4DFF',
  
  // Tints (extremely subtle background for active states)
  primaryTint: 'rgba(108, 77, 255, 0.08)',
  dangerTint: 'rgba(220, 38, 38, 0.08)',
  
  // Overlays
  overlay: 'rgba(24, 24, 27, 0.6)',
  shadowColor: 'rgba(0, 0, 0, 0.05)',
};

// CR Connect v1.0.0 is LIGHT MODE ONLY.
export const darkColors = lightColors; 

// Default export
export const colors = lightColors;

export const typography = {
  fontSizes: {
    xs: 12,
    sm: 13,
    md: 15, // Body
    lg: 17, // Section title
    xl: 24,
    xxl: 28, // Page title
    hero: 32,
  },
  fontWeights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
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
