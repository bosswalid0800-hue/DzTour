import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useWorkouts, type Workout } from "@/context/WorkoutsContext";
import { useColors } from "@/hooks/useColors";

function formatDuration(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

function formatPace(distance: number, duration: number): string {
  if (distance === 0) return "--";
  const minsPerKm = duration / distance;
  const m = Math.floor(minsPerKm);
  const s = Math.round((minsPerKm - m) * 60);
  return `${m}:${s.toString().padStart(2, "0")}/km`;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

const TYPE_LABELS: Record<string, string> = {
  easy: "Easy",
  moderate: "Moderate",
  hard: "Hard",
};

interface Props {
  workout: Workout;
  showDelete?: boolean;
}

export function WorkoutCard({ workout, showDelete = false }: Props) {
  const colors = useColors();
  const { deleteWorkout } = useWorkouts();
  const [scale] = useState(new Animated.Value(1));

  const typeColor =
    workout.type === "easy"
      ? colors.easy
      : workout.type === "hard"
        ? colors.hard
        : colors.moderate;

  const handleDelete = () => {
    Alert.alert("Delete run?", "This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteWorkout(workout.id);
          if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        },
      },
    ]);
  };

  const onPressIn = () => {
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true }).start();
  };
  const onPressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={[{ transform: [{ scale }] }]}>
      <Pressable
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderRadius: colors.radius,
          },
        ]}
      >
        <View style={styles.header}>
          <View style={styles.leftHeader}>
            <View
              style={[
                styles.typeBadge,
                { backgroundColor: typeColor + "20", borderRadius: 6 },
              ]}
            >
              <Text style={[styles.typeText, { color: typeColor }]}>
                {TYPE_LABELS[workout.type]}
              </Text>
            </View>
            <Text style={[styles.date, { color: colors.mutedForeground }]}>
              {formatDate(workout.date)}
            </Text>
          </View>
          {showDelete && (
            <Pressable onPress={handleDelete} hitSlop={12} style={styles.deleteBtn}>
              <Feather name="trash-2" size={16} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {workout.distance.toFixed(1)}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>km</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {formatDuration(workout.duration)}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>time</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {formatPace(workout.distance, workout.duration)}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>pace</Text>
          </View>
        </View>

        {workout.notes ? (
          <Text
            style={[styles.notes, { color: colors.mutedForeground, borderTopColor: colors.border }]}
            numberOfLines={2}
          >
            {workout.notes}
          </Text>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  leftHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  typeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  date: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  deleteBtn: {
    padding: 4,
  },
  stats: {
    flexDirection: "row",
    alignItems: "center",
  },
  stat: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 36,
  },
  notes: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    lineHeight: 18,
  },
});
