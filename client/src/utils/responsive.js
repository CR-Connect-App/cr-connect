// responsive.js
// Utility math for responsive typography and controlled layouts
import { useWindowDimensions } from 'react-native';

export const getFontSize = (baseSize, fontScale) => {
  // Cap the font scale so large accessibility settings don't destroy compact UI elements
  // Minimum 0.9x, Maximum 1.25x
  const limitedScale = Math.min(Math.max(fontScale, 0.9), 1.25);
  return baseSize * limitedScale;
};

export const getLayout = (width) => {
  if (width < 360) {
    return {
      horizontalPadding: 16,
      spacing: 12,
    };
  }

  if (width >= 768) {
    return {
      horizontalPadding: width * 0.1, // 10% padding on large screens
      spacing: 24,
    };
  }

  // Cap padding for standard to wide screens
  return {
    horizontalPadding: 16,
    spacing: 16,
  };
};

export const useResponsiveLayout = () => {
  const { width, height, fontScale } = useWindowDimensions();

  // Breakpoints
  const isSmallPhone = width < 360;
  const isPhone = width >= 360 && width < 600;
  const isTablet = width >= 600 && width < 900;
  const isLargeTablet = width >= 900;

  // Derived Helpers
  const isMobile = isSmallPhone || isPhone;
  const isTabletOrLarger = isTablet || isLargeTablet;

  // Standard responsive columns for generic grids
  let numColumns = 1;
  if (isTablet) numColumns = 2;
  if (isLargeTablet) numColumns = 3;

  const { horizontalPadding, spacing } = getLayout(width);

  return {
    width,
    height,
    fontScale,
    isSmallPhone,
    isPhone,
    isTablet,
    isLargeTablet,
    isMobile,
    isTabletOrLarger,
    numColumns,
    horizontalPadding,
    spacing,
  };
};
