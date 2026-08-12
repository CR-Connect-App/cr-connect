// Clean, minimal, modern Light Theme Palette
// Removing rainbow colors, sticking to strict purple + neutrals
export const lightColors = {
  // Brand & Primary
  primary: '#5B45D9',            // Modern Primary Purple
  primaryDark: '#4935B8',        // Darker state
  primaryLight: '#F0EDFF',       // Selected / Active background
  
  // Backgrounds & Surfaces
  background: '#FAF9FD',         // Main App Background (slight purple tint)
  surface: '#FFFFFF',            // Cards / Modals / Elements
  
  // Backwards compatibility for unmodified screens
  card: '#FFFFFF',                
  cardSolid: '#FFFFFF',           
  
  // Borders & Dividers
  border: '#E8E7EE',             // Subtle borders
  borderActive: '#5B45D9',       // Active focus border
  divider: '#E8E7EE',            // Clean dividers
  
  // Text Colors
  textPrimary: '#17171C',        // Deep dark text
  textSecondary: '#6B6B76',      // Secondary / Gray text
  textMuted: '#A1A1AA',          // Muted / Placeholder text
  
  // Status Colors
  danger: '#D64545',             // Error / Destructive (minimal use)
  success: '#10B981',            // Success green (minimal use)
  warning: '#F59E0B',            // Warning orange (minimal use)
  
  // Backwards compatibility for unmodified screens (force all to primary purple)
  adminPrimary: '#5B45D9',
  crPrimary: '#5B45D9',
  lrPrimary: '#5B45D9',
  studentPrimary: '#5B45D9',
  primaryTint: '#F0EDFF',
  dangerTint: 'rgba(214, 69, 69, 0.08)',
  
  // Overlays
  overlay: 'rgba(23, 23, 28, 0.6)',
  shadowColor: 'rgba(91, 69, 217, 0.08)', // Subtle purple shadow
};

// CR Connect v1.0.0 is LIGHT MODE ONLY.
export const darkColors = lightColors; 

export const colors = lightColors;
