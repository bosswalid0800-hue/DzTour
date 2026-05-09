import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";
import { useLang } from "@/context/LangContext";
import { useAuth } from "@/context/AuthContext";
import {
  getListing,
  getReviews,
  addReview,
  addFavorite,
  removeFavorite,
  getFavorites,
  createBooking,
  getListingImage,
} from "@/lib/api";

const AMENITY_ICONS: Record<string, string> = {
  wifi: "wifi",
  pool: "droplet",
  parking: "truck",
  restaurant: "coffee",
  gym: "activity",
  spa: "star",
  bar: "wine",
  ac: "wind",
};

export default function PlaceDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, lang } = useLang();
  const { isAuthenticated } = useAuth();
  const navigation = useNavigation();
  const params = useLocalSearchParams<{ id: string }>();
  const id = parseInt(params.id, 10);
  const queryClient = useQueryClient();

  const [showBooking, setShowBooking] = useState(false);
  const [guests, setGuests] = useState("2");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const { data: listing, isLoading } = useQuery({
    queryKey: ["listing", id],
    queryFn: () => getListing(id),
  });

  const { data: reviews } = useQuery({
    queryKey: ["reviews", id],
    queryFn: () => getReviews(id),
  });

  const { data: favorites } = useQuery({
    queryKey: ["favorites"],
    queryFn: getFavorites,
    enabled: isAuthenticated,
  });

  const isFavorite = favorites?.some((f) => f.id === id) ?? false;

  useEffect(() => {
    if (listing) {
      navigation.setOptions({ title: listing.name });
    }
  }, [listing, navigation]);

  const favMutation = useMutation({
    mutationFn: async () => {
      if (isFavorite) {
        await removeFavorite(id);
      } else {
        await addFavorite(id);
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["favorites"] }),
  });

  const bookMutation = useMutation({
    mutationFn: () =>
      createBooking(id, new Date().toISOString().slice(0, 10), new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10), parseInt(guests, 10) || 1),
    onSuccess: () => {
      setShowBooking(false);
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
  });

  const reviewMutation = useMutation({
    mutationFn: () => addReview(id, reviewRating, reviewComment),
    onSuccess: () => {
      setReviewComment("");
      setReviewRating(5);
      queryClient.invalidateQueries({ queryKey: ["reviews", id] });
    },
  });

  if (isLoading || !listing) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const displayName = lang === "ar" && listing.nameAr ? listing.nameAr : listing.name;
  const displayDesc = lang === "ar" && listing.descriptionAr ? listing.descriptionAr : listing.description;
  const imageUri = getListingImage(listing);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Hero Image */}
        <View style={styles.hero}>
          <Image source={{ uri: imageUri }} style={styles.heroImg} />
          <LinearGradient colors={["transparent", "rgba(0,0,0,0.6)"]} style={StyleSheet.absoluteFill} />
          {/* Favorite */}
          {isAuthenticated && (
            <Pressable
              style={[styles.favBtn, { backgroundColor: isFavorite ? colors.primary : "rgba(0,0,0,0.4)" }]}
              onPress={() => favMutation.mutate()}
            >
              <Feather name="heart" size={18} color="#fff" />
            </Pressable>
          )}
          {/* Rating */}
          {listing.rating != null && (
            <View style={styles.ratingOverlay}>
              <Feather name="star" size={14} color="#f59e0b" />
              <Text style={styles.ratingText}>{listing.rating.toFixed(1)}</Text>
              {listing.reviewCount != null && (
                <Text style={styles.reviewCountText}>({listing.reviewCount})</Text>
              )}
            </View>
          )}
        </View>

        {/* Info */}
        <Animated.View entering={FadeInDown.duration(400)} style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.typeRow}>
            <View style={[styles.typeBadge, { backgroundColor: colors.secondary }]}>
              <Text style={[styles.typeText, { color: colors.primary }]}>
                {listing.type.charAt(0).toUpperCase() + listing.type.slice(1)}
              </Text>
            </View>
            {listing.price != null && (
              <Text style={[styles.priceText, { color: colors.primary }]}>
                {listing.price} DA{t("perNight")}
              </Text>
            )}
          </View>
          <Text style={[styles.name, { color: colors.foreground }]}>{displayName}</Text>
          <View style={styles.locationRow}>
            <Feather name="map-pin" size={14} color={colors.mutedForeground} />
            <Text style={[styles.location, { color: colors.mutedForeground }]}>
              {listing.address}, {listing.city}
            </Text>
          </View>
        </Animated.View>

        {/* Description */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t("description")}</Text>
          <Text style={[styles.desc, { color: colors.mutedForeground }]}>{displayDesc}</Text>
        </Animated.View>

        {/* Amenities */}
        {listing.amenities && listing.amenities.length > 0 && (
          <Animated.View entering={FadeInDown.delay(150).duration(400)} style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t("amenities")}</Text>
            <View style={styles.amenitiesGrid}>
              {listing.amenities.map((a) => (
                <View key={a} style={[styles.amenityChip, { backgroundColor: colors.muted }]}>
                  <Feather name={(AMENITY_ICONS[a.toLowerCase()] ?? "check") as never} size={14} color={colors.primary} />
                  <Text style={[styles.amenityText, { color: colors.foreground }]}>
                    {a.charAt(0).toUpperCase() + a.slice(1)}
                  </Text>
                </View>
              ))}
            </View>
          </Animated.View>
        )}

        {/* Reviews */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t("reviews")}</Text>
          {reviews && reviews.length > 0 ? (
            reviews.slice(0, 5).map((review) => (
              <View key={review.id} style={[styles.reviewItem, { borderBottomColor: colors.border }]}>
                <View style={styles.reviewHeader}>
                  <View style={[styles.reviewAvatar, { backgroundColor: colors.primary }]}>
                    <Text style={styles.reviewAvatarText}>{review.userName.charAt(0)}</Text>
                  </View>
                  <View style={styles.reviewMeta}>
                    <Text style={[styles.reviewName, { color: colors.foreground }]}>{review.userName}</Text>
                    <View style={styles.starsRow}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Feather
                          key={i}
                          name="star"
                          size={12}
                          color={i < review.rating ? "#f59e0b" : colors.border}
                        />
                      ))}
                    </View>
                  </View>
                </View>
                <Text style={[styles.reviewComment, { color: colors.mutedForeground }]}>{review.comment}</Text>
              </View>
            ))
          ) : (
            <Text style={[styles.noReviews, { color: colors.mutedForeground }]}>No reviews yet</Text>
          )}

          {/* Write Review */}
          {isAuthenticated && (
            <View style={[styles.writeReview, { borderTopColor: colors.border }]}>
              <Text style={[styles.writeReviewTitle, { color: colors.foreground }]}>{t("writeReview")}</Text>
              <View style={styles.starsRow}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Pressable key={i} onPress={() => setReviewRating(i + 1)}>
                    <Feather
                      name="star"
                      size={24}
                      color={i < reviewRating ? "#f59e0b" : colors.border}
                    />
                  </Pressable>
                ))}
              </View>
              <TextInput
                style={[styles.reviewInput, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                placeholder={t("yourComment")}
                placeholderTextColor={colors.mutedForeground}
                value={reviewComment}
                onChangeText={setReviewComment}
                multiline
                numberOfLines={3}
              />
              <Pressable
                style={[styles.submitBtn, { backgroundColor: colors.primary, opacity: reviewMutation.isPending ? 0.6 : 1 }]}
                onPress={() => reviewMutation.mutate()}
                disabled={reviewMutation.isPending}
              >
                <Text style={[styles.submitBtnText, { color: colors.primaryForeground }]}>
                  {t("submitReview")}
                </Text>
              </Pressable>
            </View>
          )}
        </Animated.View>
      </ScrollView>

      {/* Bottom CTA */}
      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: colors.background,
            borderTopColor: colors.border,
            paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 12,
          },
        ]}
      >
        {listing.price != null && (
          <View>
            <Text style={[styles.bottomPrice, { color: colors.primary }]}>
              {listing.price} DA
            </Text>
            <Text style={[styles.bottomPriceSub, { color: colors.mutedForeground }]}>per night</Text>
          </View>
        )}
        {isAuthenticated ? (
          <Pressable
            style={[styles.bookBtn, { backgroundColor: colors.primary }]}
            onPress={() => setShowBooking(true)}
          >
            <Text style={[styles.bookBtnText, { color: colors.primaryForeground }]}>{t("bookNow")}</Text>
          </Pressable>
        ) : (
          <Pressable
            style={[styles.bookBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/login" as never)}
          >
            <Text style={[styles.bookBtnText, { color: colors.primaryForeground }]}>{t("loginToBook")}</Text>
          </Pressable>
        )}
      </View>

      {/* Booking Panel */}
      {showBooking && (
        <View
          style={[
            styles.bookingOverlay,
            { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 16 },
          ]}
        >
          <View style={styles.bookingHeader}>
            <Text style={[styles.bookingTitle, { color: colors.foreground }]}>{t("confirm")}</Text>
            <Pressable onPress={() => setShowBooking(false)}>
              <Feather name="x" size={24} color={colors.foreground} />
            </Pressable>
          </View>
          <View style={[styles.guestsRow, { borderColor: colors.border }]}>
            <Feather name="users" size={18} color={colors.mutedForeground} />
            <Text style={[styles.guestsLabel, { color: colors.foreground }]}>{t("guests")}</Text>
            <Pressable onPress={() => setGuests(String(Math.max(1, parseInt(guests || "1", 10) - 1)))}>
              <Feather name="minus-circle" size={22} color={colors.primary} />
            </Pressable>
            <Text style={[styles.guestsCount, { color: colors.foreground }]}>{guests}</Text>
            <Pressable onPress={() => setGuests(String(parseInt(guests || "1", 10) + 1))}>
              <Feather name="plus-circle" size={22} color={colors.primary} />
            </Pressable>
          </View>
          <Pressable
            style={[styles.confirmBtn, { backgroundColor: colors.primary, opacity: bookMutation.isPending ? 0.6 : 1 }]}
            onPress={() => bookMutation.mutate()}
            disabled={bookMutation.isPending}
          >
            <Text style={[styles.confirmBtnText, { color: colors.primaryForeground }]}>
              {bookMutation.isPending ? "Booking..." : t("confirm")}
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  hero: { height: 280, position: "relative" },
  heroImg: { width: "100%", height: "100%", resizeMode: "cover" },
  favBtn: { position: "absolute", top: 16, right: 16, width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  ratingOverlay: { position: "absolute", bottom: 14, left: 14, flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "rgba(0,0,0,0.55)", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  ratingText: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold" },
  reviewCountText: { color: "rgba(255,255,255,0.8)", fontSize: 12, fontFamily: "Inter_400Regular" },
  infoCard: { marginHorizontal: 16, marginTop: -20, borderRadius: 18, borderWidth: 1, padding: 18, zIndex: 2 },
  typeRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  typeBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  typeText: { fontSize: 12, fontFamily: "Inter_700Bold" },
  priceText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  name: { fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 8 },
  locationRow: { flexDirection: "row", alignItems: "flex-start", gap: 5 },
  location: { fontSize: 13, fontFamily: "Inter_400Regular", flex: 1 },
  section: { marginHorizontal: 16, marginTop: 12, borderRadius: 16, borderWidth: 1, padding: 16 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 10 },
  desc: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  amenitiesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  amenityChip: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20 },
  amenityText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  reviewItem: { paddingBottom: 14, marginBottom: 14, borderBottomWidth: 1 },
  reviewHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 },
  reviewAvatar: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  reviewAvatarText: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold" },
  reviewMeta: { flex: 1 },
  reviewName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  starsRow: { flexDirection: "row", gap: 3, marginTop: 3 },
  reviewComment: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  noReviews: { fontSize: 13, fontFamily: "Inter_400Regular" },
  writeReview: { marginTop: 16, paddingTop: 16, borderTopWidth: 1, gap: 12 },
  writeReviewTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  reviewInput: { borderWidth: 1, borderRadius: 12, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular", minHeight: 80, textAlignVertical: "top" },
  submitBtn: { paddingVertical: 12, borderRadius: 12, alignItems: "center" },
  submitBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 14, borderTopWidth: 1 },
  bottomPrice: { fontSize: 20, fontFamily: "Inter_700Bold" },
  bottomPriceSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  bookBtn: { paddingHorizontal: 28, paddingVertical: 14, borderRadius: 14 },
  bookBtnText: { fontSize: 15, fontFamily: "Inter_700Bold" },
  bookingOverlay: { position: "absolute", bottom: 0, left: 0, right: 0, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 1, padding: 20, gap: 16 },
  bookingHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  bookingTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  guestsRow: { flexDirection: "row", alignItems: "center", gap: 14, borderWidth: 1, borderRadius: 14, padding: 14 },
  guestsLabel: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium" },
  guestsCount: { fontSize: 18, fontFamily: "Inter_700Bold", minWidth: 30, textAlign: "center" },
  confirmBtn: { paddingVertical: 16, borderRadius: 14, alignItems: "center" },
  confirmBtnText: { fontSize: 16, fontFamily: "Inter_700Bold" },
});
