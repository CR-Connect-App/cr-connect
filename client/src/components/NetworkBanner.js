import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Platform } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const NetworkBanner = () => {
  const [isConnected, setIsConnected] = useState(true);
  const [dismissed, setDismissed] = useState(false);
  const slideAnim = React.useRef(new Animated.Value(-100)).current;
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      // In some edge cases on web/simulators, isConnected might be null, treat as true until confirmed false
      const connected = state.isConnected ?? true;
      setIsConnected(connected);

      // If we just reconnected, remove the dismissed state
      if (connected) {
        setDismissed(false);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isConnected && !dismissed) {
      Animated.spring(slideAnim, {
        toValue: Platform.OS === 'web' ? 0 : insets.top,
        useNativeDriver: true,
        friction: 8,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -150,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [isConnected, dismissed, slideAnim, insets.top]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY: slideAnim }],
          top: Platform.OS === 'web' ? 20 : 0,
        },
      ]}
    >
      <View style={styles.banner}>
        <Feather name="wifi-off" size={20} color="#FFF" style={styles.icon} />
        <View style={styles.textContainer}>
          <Text style={styles.title}>No Internet Connection</Text>
          <Text style={styles.subtitle}>Check your network settings.</Text>
        </View>
        <TouchableOpacity 
          onPress={() => setDismissed(true)} 
          style={styles.closeButton}
          activeOpacity={0.7}
        >
          <Feather name="x" size={20} color="#FFF" />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 9999,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF3B30', // iOS Danger Red
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    width: '100%',
    maxWidth: 500, // Look good on tablet/web
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  icon: {
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
  },
  subtitle: {
    color: '#FFF',
    fontSize: 13,
    opacity: 0.9,
    marginTop: 2,
    fontFamily: 'Inter_400Regular',
  },
  closeButton: {
    padding: 4,
  },
});

export default NetworkBanner;
