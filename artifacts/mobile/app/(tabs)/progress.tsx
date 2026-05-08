import { Feather } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useWorkouts } from "@/context/WorkoutsContext";
import { useColors } from "@/hooks/useColors";

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function formatPace(distance: number, duration: number): string {
  if (distance === 0) return "--";
  const minsPerKm = duration / distance;
  const m = Math.floor(minsPerKm);
  const s = Math.round((minsPerKm - m) * 60);
  return `${m}:${s.toString().padStart(2, "0")}/km`;
}

function formatDuration(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

function getLast6Months(): { year: number; month: number; label: string }[] {
  const result = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    result.push({
      year: d.getFullYear(),
      month: d.getMonth(),
      label: MONTHS[d.getMonth()],
    });
  }
  return result;
}

export default function ProgressScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { workouts } = useWorkouts();
  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [selectedMonth, setSelectedMonth] = useState<{ year: number; month: number } | null>(null);

  const last6 = getLast6Months();

  const monthlyData = useMemo(() => {
    return last6.map(({ year, month, label }) => {
      const runs = workouts.filter((w) => {
        const d = new Date(w.date);
        return d.getFullYear() === year && d.getMonth() === month;
      });
      const distance = runs.reduce((a, w) => a + w.distance, 0);
      const duration = runs.reduce((a, w) => a + w.duration, 0);
      return { year, month, label, runs, distance, duration };
    });
  }, [workouts, last6]);

  const maxDist = Math.max(...monthlyData.map((m) => m.distance), 1);

  const selected = selectedMonth
    ? monthlyData.find(
        (m) => m.year === selectedMonth.year && m.month === selectedMonth.month
      )
    : monthlyData[monthlyData.length - 1];

  const now = new Date();
  const isCurrentMonth =
    selected?.year === now.getFullYear() && selected?.month === now.getMonth();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: bottomPad + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.foreground }]}>Progress</Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
        Last 6 months
      </Text>

      <View
        style={[
          styles.chartCard,
          {
            backgroundColor: colors.card,
            borderRadius: colors.radius + 4,
            borderColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.chartTitle, { color: colors.mutedForeground }]}>
          DISTANCE (km)
        </Text>
        <View style={styles.barChart}>
          {monthlyData.map((m) => {
            const isSelected =
              selected?.year === m.year && selected?.month === m.month;
            const barH = m.distance > 0 ? Math.max((m.distance / maxDist) * 120, 4) : 4;
            return (
              <TouchableOpacity
                key={`${m.year}-${m.month}`}
                style={styles.barColumn}
                onPress={() =>
                  setSelectedMonth({ year: m.year, month: m.month })
                }
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.barValue,
                    {
                      color: isSelected ? colors.primary : colors.mutedForeground,
                      opacity: m.distance > 0 ? 1 : 0,
                    },
                  ]}
                >
                  {m.distance.toFixed(0)}
                </Text>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: barH,
                        backgroundColor: isSelected
                          ? colors.primary
                          : m.distance > 0
                            ? colors.primary + "50"
                            : colors.border,
                        borderRadius: 4,
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[
                    styles.barLabel,
                    { color: isSelected ? colors.primary : colors.mutedForeground },
                  ]}
                >
                  {m.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {selected && (
        <>
          <Text style={[styles.monthHeader, { color: colors.foreground }]}>
            {MONTHS[selected.month]} {selected.year}
            {isCurrentMonth ? " (current)" : ""}
          </Text>

          <View style={styles.statsGrid}>
            <StatCard
              label="Total Distance"
              value={`${selected.distance.toFixed(1)} km`}
              icon="map"
              colors={colors}
            />
            <StatCard
              label="Total Time"
              value={formatDuration(selected.duration)}
              icon="clock"
              colors={colors}
            />
            <StatCard
              label="Runs"
              value={`${selected.runs.length}`}
              icon="activity"
              colors={colors}
            />
            <StatCard
              label="Avg Pace"
              value={formatPace(selected.distance, selected.duration)}
              icon="zap"
              colors={colors}
            />
          </View>

          {selected.runs.length > 0 && (
            <>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Effort Breakdown
              </Text>
              <EffortBreakdown runs={selected.runs} colors={colors} />
            </>
          )}

          {selected.runs.length === 0 && (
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
              <Feather name="calendar" size={28} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                No runs in {MONTHS[selected.month]}
              </Text>
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

function StatCard({
  label,
  value,
  icon,
  colors,
}: {
  label: string;
  value: string;
  icon: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View
      style={[
        styles.statCard,
        {
          backgroundColor: colors.card,
          borderRadius: colors.radius,
          borderColor: colors.border,
        },
      ]}
    >
      <Feather
        name={icon as any}
        size={16}
        color={colors.primary}
        style={{ marginBottom: 6 }}
      />
      <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

function EffortBreakdown({
  runs,
  colors,
}: {
  runs: ReturnType<typeof useWorkouts>["workouts"];
  colors: ReturnType<typeof useColors>;
}) {
  const easy = runs.filter((r) => r.type === "easy").length;
  const moderate = runs.filter((r) => r.type === "moderate").length;
  const hard = runs.filter((r) => r.type === "hard").length;
  const total = runs.length;

  const bars = [
    { label: "Easy", count: easy, color: colors.easy },
    { label: "Moderate", count: moderate, color: colors.moderate },
    { label: "Hard", count: hard, color: colors.hard },
  ];

  return (
    <View
      style={[
        styles.effortCard,
        {
          backgroundColor: colors.card,
          borderRadius: colors.radius,
          borderColor: colors.border,
        },
      ]}
    >
      {bars.map((b) => (
        <View key={b.label} style={styles.effortRow}>
          <Text
            style={[styles.effortLabel, { color: colors.mutedForeground, width: 70 }]}
          >
            {b.label}
          </Text>
          <View
            style={[
              styles.effortTrack,
              { backgroundColor: colors.muted, borderRadius: 4 },
            ]}
          >
            <View
              style={[
                styles.effortBar,
                {
                  width: total > 0 ? `${(b.count / total) * 100}%` : "0%",
                  backgroundColor: b.color,
                  borderRadius: 4,
                },
              ]}
            />
          </View>
          <Text
            style={[styles.effortCount, { color: colors.foreground, width: 24 }]}
          >
            {b.count}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20 },
  title: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
    marginBottom: 20,
  },
  chartCard: {
    borderWidth: 1,
    padding: 20,
    marginBottom: 24,
  },
  chartTitle: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
    marginBottom: 16,
  },
  barChart: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 160,
    gap: 6,
  },
  barColumn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    height: "100%",
  },
  barValue: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    marginBottom: 4,
  },
  barTrack: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  bar: {
    width: "80%",
  },
  barLabel: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    marginTop: 6,
  },
  monthHeader: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    width: "47%",
    borderWidth: 1,
    padding: 16,
  },
  statValue: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 10,
  },
  effortCard: {
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  effortRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  effortLabel: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  effortTrack: {
    flex: 1,
    height: 8,
  },
  effortBar: {
    height: "100%",
  },
  effortCount: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    textAlign: "right",
  },
  emptyState: {
    alignItems: "center",
    padding: 28,
    borderWidth: 1,
    gap: 8,
    marginTop: 8,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
});
