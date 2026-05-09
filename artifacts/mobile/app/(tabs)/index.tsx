import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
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
import { useQuery } from "@tanstack/react-query";
import Animated, { FadeInDown } from "react-native-reanimated";
import { PlaceCard } from "@/components/PlaceCard";
import { SectionHeader } from "@/components/SectionHeader";
import { SkeletonRow } from "@/components/SkeletonCard";
import { useColors } from "@/hooks/useColors";
import { useLang } from "@/context/LangContext";
import { type ApiListing, getFeaturedListings, getListings } from "@/lib/api";

const HERO_IMG =
  "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?w=1200&q=85";

const CATEGORIES = [
  { key: "attraction", icon: "map-pin", color: "#f59e0b", bg: "#fef3c7", labelKey: "attractions" as const },
  { key: "hotel", icon: "home", color: "#3b82f6", bg: "#dbeafe", labelKey: "hotels" as const },
  { key: "restaurant", icon: "coffee", color: "#f43f5e", bg: "#fee2e2", labelKey: "restaurants" as const },
  { key: "transport", icon: "truck", color: "#10b981", bg: "#d1fae5", labelKey: "transport" as const },
  { key: "guide", icon: "user", color: "#8b5cf6", bg: "#ede9fe", labelKey: "guides" as const },
  { key: "activity", icon: "compass", color: "#f97316", bg: "#ffedd5", labelKey: "activities" as const },
];

const POPULAR_CITIES = [
  { name: "Algiers", ar: "الجزائر", img: "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?w=400&q=80", count: 128 },
  { name: "Tipaza", ar: "تيبازة", img: "https://images.unsplash.com/photo-1547581849-8ddd9b6e4df0?w=400&q=80", count: 42 },
  { name: "Oran", ar: "وهران", img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80", count: 56 },
  { name: "Constantine", ar: "قسنطينة", img: "https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=400&q=80", count: 34 },
  { name: "Ghardaïa", ar: "غرداية", img: "https://images.unsplash.com/photo-1548013146-72479768bada?w=400&q=80", count: 28 },
  { name: "Sahara", ar: "الصحراء", img: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=400&q=80", count: 67 },
];

const HOTEL_IMGS = [
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80",
  "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&q=80",
  "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=600&q=80",
  "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=600&q=80",
];

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, isRTL } = useLang();
  const [searchText, setSearchText] = useState("");

  const { data: featured, isLoading: featLoading } = useQuery({
    queryKey: ["featured"],
    queryFn: getFeaturedListings,
    staleTime: 5 * 60 * 1000,
  });

  const { data: hotels, isLoading: hotelLoading } = useQuery({
    queryKey: ["hotels-home"],
    queryFn: () => getListings({ type: "hotel", limit: 6 }),
    staleTime: 5 * 60 * 1000,
  });

  const handleSearch = () => {
    if (searchText.trim()) {
      router.push(`/(tabs)/search?q=${encodeURIComponent(searchText)}` as never);
    } else {
      router.push("/(tabs)/search" as never);
    }
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      {/* Hero */}
      <View style={styles.hero}>
        <Image source={{ uri: HERO_IMG }} style={styles.heroImg} />
        <LinearGradient
          colors={["rgba(0,0,0,0.1)", "rgba(0,0,0,0.65)"]}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.heroContent, { paddingTop: topPad + 16 }]}>
          <Animated.View entering={FadeInDown.delay(100).duration(500)}>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>🇩🇿  EXPLORE ALGERIA</Text>
            </View>
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(200).duration(500)}>
            <Text style={styles.heroTitle}>{t("discoverAlgeria")}</Text>
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(300).duration(500)}>
            <Text style={styles.heroSub} numberOfLines={2}>{t("tagline")}</Text>
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(400).duration(500)} style={styles.searchRow}>
            <View style={styles.searchBox}>
              <Feather name="search" size={16} color="#94a3b8" />
              <TextInput
                style={styles.searchInput}
                placeholder={t("searchPlaces")}
                placeholderTextColor="#94a3b8"
                value={searchText}
                onChangeText={setSearchText}
                onSubmitEditing={handleSearch}
                returnKeyType="search"
              />
            </View>
            <Pressable style={styles.searchBtn} onPress={handleSearch}>
              <Feather name="search" size={18} color="#fff" />
            </Pressable>
          </Animated.View>
        </View>
      </View>

      {/* Category Row */}
      <Animated.View entering={FadeInDown.delay(500).duration(400)}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catRow}
        >
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat.key}
              style={[styles.catBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => router.push(`/category/${cat.key}` as never)}
            >
              <View style={[styles.catIcon, { backgroundColor: cat.bg }]}>
                <Feather name={cat.icon as never} size={20} color={cat.color} />
              </View>
              <Text style={[styles.catLabel, { color: colors.foreground }]}>{t(cat.labelKey)}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </Animated.View>

      {/* Tipaza Spotlight */}
      <Animated.View
        entering={FadeInDown.delay(100).duration(500)}
        style={{ paddingHorizontal: 16, marginBottom: 24 }}
      >
        <Pressable
          style={styles.tipazaCard}
          onPress={() => router.push("/category/attraction" as never)}
        >
          <Image
            source={{ uri: "https://images.unsplash.com/photo-1547581849-8ddd9b6e4df0?w=900&q=80" }}
            style={styles.tipazaImg}
          />
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.88)"]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.tipazaBadge}>
            <Feather name="award" size={11} color="#fff" />
            <Text style={styles.tipazaBadgeText}>{t("tipazaBadge")}</Text>
          </View>
          <View style={styles.tipazaInfo}>
            <Text style={styles.tipazaTitle}>{t("tipazaTitle")}</Text>
            <Text style={styles.tipazaDesc} numberOfLines={2}>{t("tipazaDesc")}</Text>
            <View style={styles.tipazaHighlights}>
              {["UNESCO", "Mediterranean", "Roman Ruins"].map((h) => (
                <View key={h} style={styles.highlight}>
                  <Text style={styles.highlightText}>{h}</Text>
                </View>
              ))}
            </View>
          </View>
        </Pressable>
      </Animated.View>

      {/* Featured Destinations */}
      <View style={{ marginBottom: 24 }}>
        <SectionHeader
          badge="MUST VISIT"
          title={t("featuredDest")}
          onViewAll={() => router.push("/(tabs)/explore" as never)}
          viewAllLabel={t("viewAll")}
        />
        {featLoading ? (
          <SkeletonRow />
        ) : (
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={featured ?? []}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
            renderItem={({ item, index }) => (
              <View style={{ width: 220 }}>
                <PlaceCard item={item} compact index={index} />
              </View>
            )}
            ListEmptyComponent={
              <Text style={[styles.emptyHint, { color: colors.mutedForeground }]}>
                No featured places yet
              </Text>
            }
          />
        )}
      </View>

      {/* Best Hotels */}
      <View style={{ marginBottom: 24 }}>
        <SectionHeader
          badge="ACCOMMODATIONS"
          title={t("bestHotels")}
          onViewAll={() => router.push("/category/hotel" as never)}
          viewAllLabel={t("viewAll")}
        />
        {hotelLoading ? (
          <SkeletonRow />
        ) : (
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={hotels ?? []}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
            renderItem={({ item, index }) => (
              <HotelCard
                item={item}
                index={index}
                img={HOTEL_IMGS[index % HOTEL_IMGS.length]}
                colors={colors}
              />
            )}
            ListEmptyComponent={
              <Text style={[styles.emptyHint, { color: colors.mutedForeground }]}>
                No hotels listed yet
              </Text>
            }
          />
        )}
      </View>

      {/* Popular Cities */}
      <View style={{ marginBottom: 8 }}>
        <SectionHeader badge="EXPLORE" title={t("popularCities")} viewAllLabel={t("viewAll")} />
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={POPULAR_CITIES}
          keyExtractor={(item) => item.name}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}
          renderItem={({ item, index }) => (
            <CityCard item={item} index={index} colors={colors} isRTL={isRTL} />
          )}
        />
      </View>
    </ScrollView>
  );
}

function HotelCard({
  item,
  index,
  img,
  colors,
}: {
  item: ApiListing;
  index: number;
  img: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(index * 80).duration(400)}>
      <Pressable
        style={[styles.hotelCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => router.push(`/place/${item.id}` as never)}
      >
        <Image source={{ uri: img }} style={styles.hotelImg} />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.65)"]}
          style={StyleSheet.absoluteFillObject}
        />
        {item.rating != null && (
          <View style={styles.hotelRating}>
            <Feather name="star" size={11} color="#f59e0b" />
            <Text style={styles.hotelRatingText}>{item.rating.toFixed(1)}</Text>
          </View>
        )}
        <View style={styles.hotelInfo}>
          <Text style={styles.hotelName} numberOfLines={1}>{item.name}</Text>
          <View style={styles.hotelMeta}>
            <Feather name="map-pin" size={11} color="rgba(255,255,255,0.75)" />
            <Text style={styles.hotelCity}>{item.city}</Text>
            {item.price != null && (
              <Text style={styles.hotelPrice}>{item.price} DA/night</Text>
            )}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

function CityCard({
  item,
  index,
  colors,
  isRTL,
}: {
  item: (typeof POPULAR_CITIES)[0];
  index: number;
  colors: ReturnType<typeof useColors>;
  isRTL: boolean;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(index * 60).duration(400)}>
      <Pressable
        style={styles.cityCard}
        onPress={() => router.push(`/(tabs)/search?city=${item.name}` as never)}
      >
        <Image source={{ uri: item.img }} style={styles.cityImg} />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.75)"]}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.cityInfo}>
          <Text style={styles.cityName}>{isRTL ? item.ar : item.name}</Text>
          <Text style={styles.cityCount}>{item.count} places</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: { height: 400, position: "relative" },
  heroImg: { width: "100%", height: "100%", resizeMode: "cover" },
  heroContent: {
    position: "absolute",
    inset: 0,
    padding: 20,
    justifyContent: "flex-end",
    paddingBottom: 24,
  },
  heroBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#f59e0b",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 12,
  },
  heroBadgeText: { color: "#fff", fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 1 },
  heroTitle: { color: "#fff", fontSize: 34, fontFamily: "Inter_700Bold", marginBottom: 8, lineHeight: 40 },
  heroSub: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginBottom: 18,
    lineHeight: 20,
  },
  searchRow: { flexDirection: "row", gap: 10 },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
  },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", color: "#0d1629" },
  searchBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#f59e0b",
    alignItems: "center",
    justifyContent: "center",
  },
  catRow: { paddingHorizontal: 16, paddingVertical: 18, gap: 10 },
  catBtn: {
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    minWidth: 78,
  },
  catIcon: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  catLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  tipazaCard: { borderRadius: 18, overflow: "hidden", height: 220 },
  tipazaImg: { width: "100%", height: "100%", resizeMode: "cover" },
  tipazaBadge: {
    position: "absolute",
    top: 14,
    left: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#f59e0b",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  tipazaBadgeText: { color: "#fff", fontSize: 11, fontFamily: "Inter_700Bold" },
  tipazaInfo: { position: "absolute", bottom: 0, left: 0, right: 0, padding: 16 },
  tipazaTitle: { color: "#fff", fontSize: 17, fontFamily: "Inter_700Bold", marginBottom: 4 },
  tipazaDesc: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginBottom: 10,
  },
  tipazaHighlights: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  highlight: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  highlightText: { color: "#fff", fontSize: 11, fontFamily: "Inter_600SemiBold" },
  hotelCard: { width: 220, height: 185, borderRadius: 14, overflow: "hidden", borderWidth: 1 },
  hotelImg: { width: "100%", height: "100%", resizeMode: "cover", position: "absolute" },
  hotelRating: {
    position: "absolute",
    top: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(0,0,0,0.55)",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
  },
  hotelRatingText: { color: "#fff", fontSize: 12, fontFamily: "Inter_700Bold" },
  hotelInfo: { position: "absolute", bottom: 0, left: 0, right: 0, padding: 12 },
  hotelName: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold", marginBottom: 4 },
  hotelMeta: { flexDirection: "row", alignItems: "center", gap: 5 },
  hotelCity: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    flex: 1,
  },
  hotelPrice: { color: "#f59e0b", fontSize: 12, fontFamily: "Inter_700Bold" },
  cityCard: { width: 140, height: 170, borderRadius: 14, overflow: "hidden" },
  cityImg: { width: "100%", height: "100%", resizeMode: "cover", position: "absolute" },
  cityInfo: { position: "absolute", bottom: 0, left: 0, right: 0, padding: 10 },
  cityName: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  cityCount: { color: "rgba(255,255,255,0.75)", fontSize: 11, fontFamily: "Inter_400Regular" },
  emptyHint: { fontSize: 13, fontFamily: "Inter_400Regular", paddingHorizontal: 16 },
});
