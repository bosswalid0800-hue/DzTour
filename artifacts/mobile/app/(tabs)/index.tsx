import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useMemo } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WorkoutCard } from "@/components/WorkoutCard";
import { useWorkouts } from "@/context/WorkoutsContext";
import { useColors } from "@/hooks/useColors";

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function formatTotalTime(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { workouts, loading } = useWorkouts();

  const stats = useMemo(() => {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisMonth = workouts.filter((w) => new Date(w.date) >= monthStart);
    const totalDist = thisMonth.reduce((a, w) => a + w.distance, 0);
    const totalMins = thisMonth.reduce((a, w) => a + w.duration, 0);
    const runCount = thisMonth.length;
    return { totalDist, totalMins, runCount };
  }, [workouts]);

  const recent = workouts.slice(0, 3);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: (Platform.OS === "web" ? 34 : insets.bottom) + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topRow}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
            {getGreeting()} 👟
          </Text>
          <Text style={[styles.headline, { color: colors.foreground }]}>Your Runs</Text>
        </View>
      </View>

      <View
        style={[
          styles.heroCard,
          {
            backgroundColor: colors.primary,
            borderRadius: colors.radius + 4,
            marginTop: 20,
          },
        ]}
      >
        <Text style={[styles.heroLabel, { color: "rgba(255,255,255,0.75)" }]}>
          This month
        </Text>
        <View style={styles.heroStats}>
          <View style={styles.heroStat}>
            <Text style={styles.heroValue}>{stats.totalDist.toFixed(1)}</Text>
            <Text style={styles.heroUnit}>km</Text>
          </View>
          <View style={[styles.heroDivider, { backgroundColor: "rgba(255,255,255,0.25)" }]} />
          <View style={styles.heroStat}>
            <Text style={styles.heroValue}>{formatTotalTime(stats.totalMins)}</Text>
            <Text style={styles.heroUnit}>time</Text>
          </View>
          <View style={[styles.heroDivider, { backgroundColor: "rgba(255,255,255,0.25)" }]} />
          <View style={styles.heroStat}>
            <Text style={styles.heroValue}>{stats.runCount}</Text>
            <Text style={styles.heroUnit}>runs</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.logBtn,
          { backgroundColor: colors.foreground, borderRadius: colors.radius, marginTop: 16 },
        ]}
        activeOpacity={0.85}
        onPress={() => {
          if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          router.push("/log");
        }}
      >
        <Feather name="plus" size={20} color={colors.background} />
        <Text style={[styles.logBtnText, { color: colors.background }]}>Log a Run</Text>
      </TouchableOpacity>

      <View style={[styles.sectionRow, { marginTop: 28 }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Runs</Text>
        {workouts.length > 3 && (
          <Pressable onPress={() => router.push("/(tabs)/history")}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
          </Pressable>
        )}
      </View>

      {loading ? (
        <Text style={[styles.empty, { color: colors.mutedForeground }]}>Loading...</Text>
      ) : recent.length === 0 ? (
        <View
          style={[
            styles.emptyState,
            {
              backgroundColor: colors.card,
              borderRadius: colors.radius,
              borderColor: colors.border,
            },
          ]}
        >
          <Feather name="activity" size={32} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No runs yet</Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            Tap "Log a Run" to record your first workout
          </Text>
        </View>
      ) : (
        recent.map((w) => <WorkoutCard key={w.id} workout={w} />)
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20 },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  greeting: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  headline: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    marginTop: 2,
  },
  heroCard: {
    padding: 24,
  },
  heroLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginBottom: 14,
  },
  heroStats: {
    flexDirection: "row",
    alignItems: "center",
  },
  heroStat: {
    flex: 1,
    alignItems: "center",
  },
  heroValue: {
    fontSize: 30,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  heroUnit: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.75)",
    marginTop: 2,
  },
  heroDivider: {
    width: 1,
    height: 44,
  },
  logBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
  },
  logBtnText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
  seeAll: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  empty: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginTop: 20,
  },
  emptyState: {
    alignItems: "center",
    padding: 32,
    borderWidth: 1,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginTop: 8,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
});
