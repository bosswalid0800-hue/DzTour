import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface SectionHeaderProps {
  badge?: string;
  title: string;
  onViewAll?: () => void;
  viewAllLabel?: string;
}

export function SectionHeader({
  badge,
  title,
  onViewAll,
  viewAllLabel = "View All",
}: SectionHeaderProps) {
  const colors = useColors();
  return (
    <View style={styles.container}>
      <View style={styles.left}>
        {badge && (
          <Text style={[styles.badge, { color: colors.primary }]}>{badge}</Text>
        )}
        <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
      </View>
      {onViewAll && (
        <Pressable style={styles.viewAll} onPress={onViewAll}>
          <Text style={[styles.viewAllText, { color: colors.primary }]}>
            {viewAllLabel}
          </Text>
          <Feather name="chevron-right" size={16} color={colors.primary} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginBottom: 14,
    paddingHorizontal: 16,
  },
  left: {
    flex: 1,
  },
  badge: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 3,
  },
  title: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  viewAll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  viewAllText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
});
