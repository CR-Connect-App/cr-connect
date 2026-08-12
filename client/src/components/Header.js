import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { colors } from "../theme/colors";

export const Header = ({ onNotificationPress, unreadCount = 0 }) => {
  const { user, role, logout } = useAuth();
  const { colors } = useTheme();

  const collegeCode = user?.collegeId?.code || "CR CONNECT";
  const divisionName = user?.divisionId?.name
    ? `Div ${user?.divisionId?.name}`
    : "";
  const branchCode = user?.branchId?.code || "";

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.backgroundSecondary,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <View style={styles.leftSection}>
        <View
          style={[
            styles.logoBadge,
            { backgroundColor: colors.primaryTint, borderColor: colors.border },
          ]}
        >
          <Ionicons name="school" size={20} color={colors.primary} />
        </View>
        <View style={styles.titleContainer}>
          <Text style={[styles.brandTitle, { color: colors.textPrimary }]}>
            CR CONNECT
          </Text>
          <Text style={[styles.subTitle, { color: colors.textSecondary }]}>
            {role === "superadmin"
              ? "Super Admin Portal"
              : `${collegeCode} • ${branchCode} ${divisionName}`}
          </Text>
        </View>
      </View>

      <View style={styles.rightSection}>
        {role !== "superadmin" && (
          <TouchableOpacity
            style={[
              styles.iconButton,
              {
                backgroundColor: colors.cardSecondary,
                borderColor: colors.border,
              },
            ]}
            onPress={onNotificationPress}
          >
            <Ionicons
              name="notifications-outline"
              size={22}
              color={colors.textPrimary}
            />
            {unreadCount > 0 && (
              <View style={[styles.badge, { backgroundColor: colors.danger }]}>
                <Text style={styles.badgeText}>
                  {unreadCount > 9 ? "9+" : unreadCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[
            styles.logoutButton,
            {
              backgroundColor: colors.dangerTint,
              borderColor: colors.danger + "33",
            },
          ]}
          onPress={logout}
        >
          <Ionicons name="log-out-outline" size={20} color={colors.danger} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.backgroundSecondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    borderWidth: 1,
  },
  titleContainer: {
    justifyContent: "center",
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.textPrimary,
    letterSpacing: 0.5,
  },
  subTitle: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: "500",
    marginTop: 1,
  },
  rightSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.cardSecondary,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    borderWidth: 1,
    borderColor: colors.border,
  },
  logoutButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    backgroundColor: colors.danger,
    borderRadius: 9,
    minWidth: 16,
    height: 16,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 3,
  },
  badgeText: {
    color: "#FFF",
    fontSize: 9,
    fontWeight: "700",
  },
});

export default Header;
