import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";
import { useLang } from "@/context/LangContext";
import { useAuth } from "@/context/AuthContext";
import { type ApiBooking, getBookings, cancelBooking } from "@/lib/api";
import { type TranslationKey } from "@/context/LangContext";

const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  confirmed: "#22c55e",
  cancelled: "#ef4444",
};

export default function BookingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useLang();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data: bookings, isLoading } = useQuery({
    queryKey: ["bookings"],
    queryFn: getBookings,
    enabled: isAuthenticated,
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) => cancelBooking(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["bookings"] }),
  });

  if (!isAuthenticated) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Feather name="calendar" size={48} color={colors.border} />
        <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
          {t("loginRequired")}
        </Text>
        <Pressable
          style={[styles.loginBtn, { backgroundColor: colors.primary }]}
          onPress={() => router.push("/login" as never)}
        >
          <Text style={[styles.loginBtnText, { color: colors.primaryForeground }]}>
            {t("login")}
          </Text>
        </Pressable>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      data={bookings ?? []}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={[
        styles.list,
        { paddingBottom: Platform.OS === "web" ? 120 : insets.bottom + 24 },
      ]}
      renderItem={({ item, index }) => (
        <BookingCard
          booking={item}
          index={index}
          colors={colors}
          t={t}
          onCancel={(id) => cancelMutation.mutate(id)}
          cancelling={cancelMutation.isPending}
        />
      )}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Feather name="calendar" size={48} color={colors.border} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>{t("noBookings")}</Text>
          <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>{t("noBookingsDesc")}</Text>
          <Pressable
            style={[styles.exploreBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/(tabs)/explore" as never)}
          >
            <Text style={[styles.exploreBtnText, { color: colors.primaryForeground }]}>
              Explore Now
            </Text>
          </Pressable>
        </View>
      }
      showsVerticalScrollIndicator={false}
    />
  );
}

function BookingCard({
  booking,
  index,
  colors,
  t,
  onCancel,
  cancelling,
}: {
  booking: ApiBooking;
  index: number;
  colors: ReturnType<typeof useColors>;
  t: (k: TranslationKey) => string;
  onCancel: (id: number) => void;
  cancelling: boolean;
}) {
  const statusColor = STATUS_COLORS[booking.status] ?? "#64748b";
  const statusLabel = booking.status.charAt(0).toUpperCase() + booking.status.slice(1);

  return (
    <Animated.View entering={FadeInDown.delay(index * 80).duration(400)}>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.cardHeader}>
          <View style={styles.cardLeft}>
            <Text style={[styles.cardName, { color: colors.foreground }]} numberOfLines={1}>
              {booking.listingName}
            </Text>
            <Text style={[styles.cardId, { color: colors.mutedForeground }]}>
              Booking #{booking.id}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + "20" }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.dateRow}>
          <View style={styles.dateItem}>
            <Feather name="log-in" size={14} color={colors.mutedForeground} />
            <View>
              <Text style={[styles.dateLabel, { color: colors.mutedForeground }]}>Check-in</Text>
              <Text style={[styles.dateValue, { color: colors.foreground }]}>{booking.checkIn}</Text>
            </View>
          </View>
          <Feather name="arrow-right" size={16} color={colors.border} />
          <View style={styles.dateItem}>
            <Feather name="log-out" size={14} color={colors.mutedForeground} />
            <View>
              <Text style={[styles.dateLabel, { color: colors.mutedForeground }]}>Check-out</Text>
              <Text style={[styles.dateValue, { color: colors.foreground }]}>{booking.checkOut}</Text>
            </View>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <View style={styles.footerLeft}>
            <Feather name="users" size={14} color={colors.mutedForeground} />
            <Text style={[styles.footerText, { color: colors.mutedForeground }]}>{booking.guests} guests</Text>
          </View>
          <Text style={[styles.totalPrice, { color: colors.primary }]}>
            {booking.totalPrice} DA
          </Text>
        </View>

        {booking.status === "pending" && (
          <Pressable
            style={[styles.cancelBtn, { borderColor: "#fecaca", opacity: cancelling ? 0.6 : 1 }]}
            onPress={() => onCancel(booking.id)}
            disabled={cancelling}
          >
            <Text style={styles.cancelBtnText}>Cancel Booking</Text>
          </Pressable>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 32 },
  loginBtn: { paddingHorizontal: 28, paddingVertical: 12, borderRadius: 14 },
  loginBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  list: { padding: 16 },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 12 },
  cardHeader: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 },
  cardLeft: { flex: 1, marginRight: 10 },
  cardName: { fontSize: 16, fontFamily: "Inter_700Bold" },
  cardId: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusText: { fontSize: 12, fontFamily: "Inter_700Bold" },
  divider: { height: 1, marginBottom: 12 },
  dateRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  dateItem: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  dateLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  dateValue: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  cardFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  footerLeft: { flexDirection: "row", alignItems: "center", gap: 6 },
  footerText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  totalPrice: { fontSize: 18, fontFamily: "Inter_700Bold" },
  cancelBtn: { marginTop: 12, paddingVertical: 10, borderRadius: 10, borderWidth: 1, alignItems: "center", backgroundColor: "#fef2f2" },
  cancelBtnText: { color: "#ef4444", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginTop: 8 },
  emptySub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  exploreBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24, marginTop: 8 },
  exploreBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
