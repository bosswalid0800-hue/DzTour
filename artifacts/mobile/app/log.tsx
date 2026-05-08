import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useWorkouts, type RunType } from "@/context/WorkoutsContext";
import { useColors } from "@/hooks/useColors";

const RUN_TYPES: { value: RunType; label: string; desc: string }[] = [
  { value: "easy", label: "Easy", desc: "Conversational pace" },
  { value: "moderate", label: "Moderate", desc: "Comfortably hard" },
  { value: "hard", label: "Hard", desc: "Race effort" },
];

export default function LogScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addWorkout } = useWorkouts();

  const [distance, setDistance] = useState("");
  const [hours, setHours] = useState("");
  const [minutes, setMinutes] = useState("");
  const [type, setType] = useState<RunType>("easy");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    const dist = parseFloat(distance);
    if (!distance || isNaN(dist) || dist <= 0) {
      newErrors.distance = "Enter a valid distance";
    }
    const h = parseInt(hours || "0");
    const m = parseInt(minutes || "0");
    const totalMins = h * 60 + m;
    if (totalMins <= 0) {
      newErrors.duration = "Enter a valid duration";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) {
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    setSaving(true);
    const h = parseInt(hours || "0");
    const m = parseInt(minutes || "0");
    await addWorkout({
      date: new Date().toISOString(),
      distance: parseFloat(distance),
      duration: h * 60 + m,
      type,
      notes: notes.trim() || undefined,
    });
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaving(false);
    router.back();
  };

  const typeColor = (t: RunType) =>
    t === "easy" ? colors.easy : t === "hard" ? colors.hard : colors.moderate;

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 16,
            borderBottomColor: colors.border,
            backgroundColor: colors.background,
          },
        ]}
      >
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Feather name="x" size={24} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>Log a Run</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>DISTANCE (km)</Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colors.card,
              borderColor: errors.distance ? colors.destructive : colors.border,
              borderRadius: colors.radius,
              color: colors.foreground,
            },
          ]}
          placeholder="0.0"
          placeholderTextColor={colors.mutedForeground}
          keyboardType="decimal-pad"
          value={distance}
          onChangeText={(t) => {
            setDistance(t);
            setErrors((e) => ({ ...e, distance: "" }));
          }}
        />
        {errors.distance ? (
          <Text style={[styles.error, { color: colors.destructive }]}>{errors.distance}</Text>
        ) : null}

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground, marginTop: 20 }]}>
          DURATION
        </Text>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.card,
                  borderColor: errors.duration ? colors.destructive : colors.border,
                  borderRadius: colors.radius,
                  color: colors.foreground,
                  textAlign: "center",
                },
              ]}
              placeholder="0"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="number-pad"
              value={hours}
              onChangeText={(t) => {
                setHours(t);
                setErrors((e) => ({ ...e, duration: "" }));
              }}
            />
            <Text style={[styles.unitLabel, { color: colors.mutedForeground }]}>hours</Text>
          </View>
          <Text style={[styles.colon, { color: colors.mutedForeground }]}>:</Text>
          <View style={{ flex: 1 }}>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.card,
                  borderColor: errors.duration ? colors.destructive : colors.border,
                  borderRadius: colors.radius,
                  color: colors.foreground,
                  textAlign: "center",
                },
              ]}
              placeholder="00"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="number-pad"
              maxLength={2}
              value={minutes}
              onChangeText={(t) => {
                setMinutes(t);
                setErrors((e) => ({ ...e, duration: "" }));
              }}
            />
            <Text style={[styles.unitLabel, { color: colors.mutedForeground }]}>minutes</Text>
          </View>
        </View>
        {errors.duration ? (
          <Text style={[styles.error, { color: colors.destructive }]}>{errors.duration}</Text>
        ) : null}

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground, marginTop: 20 }]}>
          EFFORT LEVEL
        </Text>
        <View style={styles.typeRow}>
          {RUN_TYPES.map((t) => {
            const selected = type === t.value;
            const tc = typeColor(t.value);
            return (
              <Pressable
                key={t.value}
                onPress={() => {
                  setType(t.value);
                  if (Platform.OS !== "web") Haptics.selectionAsync();
                }}
                style={[
                  styles.typeBtn,
                  {
                    backgroundColor: selected ? tc + "15" : colors.card,
                    borderColor: selected ? tc : colors.border,
                    borderRadius: colors.radius,
                    flex: 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.typeBtnLabel,
                    { color: selected ? tc : colors.mutedForeground },
                  ]}
                >
                  {t.label}
                </Text>
                <Text
                  style={[
                    styles.typeBtnDesc,
                    { color: selected ? tc : colors.mutedForeground },
                  ]}
                  numberOfLines={1}
                >
                  {t.desc}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground, marginTop: 20 }]}>
          NOTES (optional)
        </Text>
        <TextInput
          style={[
            styles.notesInput,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
              color: colors.foreground,
            },
          ]}
          placeholder="How did the run feel?"
          placeholderTextColor={colors.mutedForeground}
          multiline
          numberOfLines={3}
          value={notes}
          onChangeText={setNotes}
        />

        <TouchableOpacity
          style={[
            styles.saveBtn,
            {
              backgroundColor: saving ? colors.muted : colors.primary,
              borderRadius: colors.radius,
              marginTop: 28,
            },
          ]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.85}
        >
          <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>
            {saving ? "Saving..." : "Save Run"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  content: {
    padding: 20,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    padding: 14,
    fontSize: 18,
    fontFamily: "Inter_500Medium",
  },
  error: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  colon: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    paddingBottom: 20,
  },
  unitLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginTop: 4,
  },
  typeRow: {
    flexDirection: "row",
    gap: 8,
  },
  typeBtn: {
    borderWidth: 1.5,
    padding: 12,
    alignItems: "center",
  },
  typeBtnLabel: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  typeBtnDesc: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  notesInput: {
    borderWidth: 1,
    padding: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    minHeight: 90,
    textAlignVertical: "top",
  },
  saveBtn: {
    padding: 16,
    alignItems: "center",
  },
  saveBtnText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
