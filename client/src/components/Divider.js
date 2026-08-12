import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors } from '../theme';

export const Divider = ({ style, space = 0 }) => {
  return (
    <View style={[
      styles.divider, 
      { 
        backgroundColor: colors.divider,
        marginVertical: space 
      },
      style
    ]} />
  );
};

const styles = StyleSheet.create({
  divider: {
    height: 1,
    width: '100%',
  },
});

export default Divider;
