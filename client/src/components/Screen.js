import React from 'react';
import { View, StyleSheet, useWindowDimensions, SafeAreaView } from 'react-native';
import { colors, dimensions } from '../theme';
import { getLayout } from '../utils/responsive';

/**
 * Screen Component
 * 
 * Master wrapper for all application screens.
 * Implements the MAX_CONTENT_WIDTH bounding and dynamic horizontal padding.
 * Enforces the visual structure mentioned in the design requirements.
 */
export const Screen = ({ 
  children, 
  style, 
  contentContainerStyle, 
  backgroundColor = colors.background,
  noSafeArea = false,
}) => {
  const { width } = useWindowDimensions();
  const { horizontalPadding } = getLayout(width);

  const Container = noSafeArea ? View : SafeAreaView;

  return (
    <Container style={[styles.root, { backgroundColor }, style]}>
      <View style={[
        styles.bounds,
        { paddingHorizontal: horizontalPadding },
        contentContainerStyle
      ]}>
        {children}
      </View>
    </Container>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  bounds: {
    flex: 1,
    width: '100%',
    maxWidth: dimensions.MAX_CONTENT_WIDTH,
    alignSelf: 'center',
  },
});

export default Screen;
