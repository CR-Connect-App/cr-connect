import React, { useRef, useEffect, useState } from "react";
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  useWindowDimensions,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import { typography, spacing } from "../theme";
import { triggerHaptic } from "../services/haptics";
import { getFontSize } from "../utils/responsive";

export default function CustomTabBar({ state, descriptors, navigation }) {
  const { fontScale, width } = useWindowDimensions();
  const { colors } = useTheme();

  // Calculate tab width based on number of routes
  const tabWidth = width / state.routes.length;
  
  // Animation value for the sliding background box
  const translateX = useRef(new Animated.Value(state.index * tabWidth)).current;

  useEffect(() => {
    Animated.spring(translateX, {
      toValue: state.index * tabWidth,
      useNativeDriver: true,
      bounciness: 0,
      speed: 12,
    }).start();
  }, [state.index, tabWidth]);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.surface, borderTopColor: colors.border },
      ]}
    >
      <View style={styles.tabRow}>
        {/* Animated Highlight Box */}
        <Animated.View
          style={[
            styles.highlightBox,
            {
              backgroundColor: colors.primaryTint,
              width: tabWidth - 24, // Add padding
              transform: [{ translateX }],
            },
          ]}
        />

        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          
          // Map route names to labels and icons (could also come from options)
          let label = route.name;
          let icon = "circle";
          
          if (route.name === "dashboard") { label = "Home"; icon = "home"; }
          else if (route.name === "chat") { label = "Chat"; icon = "message-circle"; }
          else if (route.name === "notes") { label = "Notes"; icon = "file-text"; }
          else if (route.name === "announcements") { label = "Notices"; icon = "bell"; }
          else if (route.name === "profile") { label = "Profile"; icon = "user"; }
          else if (route.name === "admin") { label = "Hierarchy"; icon = "layers"; }
          else if (route.name === "analytics") { label = "Stats"; icon = "bar-chart-2"; }

          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              triggerHaptic("light");
              navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              style={styles.tabItem}
              activeOpacity={0.8}
            >
              <View style={styles.iconContainer}>
                <Feather
                  name={icon}
                  size={22}
                  color={isFocused ? colors.primary : colors.textMuted}
                />
              </View>
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color: isFocused ? colors.primary : colors.textMuted,
                    fontWeight: isFocused
                      ? typography.fontWeights.semibold
                      : typography.fontWeights.medium,
                    fontSize: getFontSize(11, fontScale),
                  },
                ]}
                numberOfLines={1}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 72,
    borderTopWidth: 1,
    paddingTop: spacing.xs,
    paddingBottom: Platform.OS === "ios" ? 24 : spacing.sm,
    width: "100%",
    alignSelf: "center",
  },
  tabRow: {
    flexDirection: "row",
    flex: 1,
    position: "relative",
  },
  highlightBox: {
    position: "absolute",
    height: "100%",
    borderRadius: 12,
    left: 12, // Offset for the padding width deduction
    top: 0,
    bottom: 0,
    zIndex: 0,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  tabLabel: {
    textAlign: "center",
  },
});
