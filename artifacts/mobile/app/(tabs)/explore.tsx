import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";
import { useLang } from "@/context/LangContext";

const CATEGORIES = [
  { key: "attraction", icon: "map-pin", color: "#f59e0b", bg: "#fef3c7", img: "https://images.unsplash.com/photo-1547581849-8ddd9b6e4df0?w=500&q=80", labelKey: "attractions" as const },
  { key: "hotel", icon: "home", color: "#3b82f6", bg: "#dbeafe", img: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&q=80", labelKey: "hotels" as const },
  { key: "restaurant", icon: "coffee", color: "#f43f5e", bg: "#fee2e2", img: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=500&q=80", labelKey: "restaurants" as const },
  { key: "transport", icon: "truck", color: "#10b981", bg: "#d1fae5", img: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=500&q=80", labelKey: "transport" as const },
  { key: "guide", icon: "user", color: "#8b5cf6", bg: "#ede9fe", img: "https://images.unsplash.com/photo-1527631746610-bca00a040d60?w=500&q=80", labelKey: "guides" as const },
  { key: "activity", icon: "compass", color: "#f97316", bg: "#ffedd5", img: "https://images.unsplash.com/photo-1551632811-561732d1e306?w=500&q=80", labelKey: "activities" as const },
];

const HIGHLIGHTS = [
  { title: "Sahara Desert", subtitle: "Golden dunes & starry nights", img: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=600&q=80" },
  { title: "Tipaza Ruins", subtitle: "UNESCO World Heritage", img: "https://images.unsplash.com/photo-1547581849-8ddd9b6e4df0?w=600&q=80" },
  { title: "Casbah of Algiers", subtitle: "Ancient medina", img: "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?w=600&q=80" },
];

export default function ExploreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useLang();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      <View style={[styles.header, { paddingTop: topPad + 16, backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>{t("explore")}</Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>Browse all categories</Text>
      </View>

      {/* Category Grid */}
      <View style={styles.grid}>
        {CATEGORIES.map((cat, index) => (
          <Animated.View
            key={cat.key}
            entering={FadeInDown.delay(index * 80).duration(400)}
            style={styles.gridItem}
          >
            <Pressable
              style={styles.catCard}
              onPress={() => router.push(`/category/${cat.key}` as never)}
            >
              <Image source={{ uri: cat.img }} style={styles.catImg} />
              <LinearGradient
                colors={["rgba(0,0,0,0.0)", "rgba(0,0,0,0.7)"]}
                style={StyleSheet.absoluteFill}
              />
              <View style={[styles.catIconBadge, { backgroundColor: cat.color }]}>
                <Feather name={cat.icon as never} size={16} color="#fff" />
              </View>
              <View style={styles.catInfo}>
                <Text style={styles.catName}>{t(cat.labelKey)}</Text>
              </View>
            </Pressable>
          </Animated.View>
        ))}
      </View>

      {/* Top Destinations */}
      <View style={[styles.section, { borderTopColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Top Destinations</Text>
        {HIGHLIGHTS.map((item, index) => (
          <Animated.View key={item.title} entering={FadeInDown.delay(index * 100).duration(400)}>
            <Pressable
              style={[styles.highlightRow, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => router.push("/(tabs)/search" as never)}
            >
              <Image source={{ uri: item.img }} style={styles.highlightImg} />
              <View style={styles.highlightInfo}>
                <Text style={[styles.highlightTitle, { color: colors.foreground }]}>{item.title}</Text>
                <Text style={[styles.highlightSub, { color: colors.mutedForeground }]}>{item.subtitle}</Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
            </Pressable>
          </Animated.View>
        ))}
      </View>

      {/* Become a Partner CTA */}
      <Animated.View entering={FadeInDown.delay(400).duration(400)} style={{ paddingHorizontal: 16, marginBottom: 16 }}>
        <Pressable
          style={styles.partnerCTA}
          onPress={() => router.push("/(tabs)/profile" as never)}
        >
          <LinearGradient
            colors={["#f59e0b", "#d97706"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.partnerGrad}
          >
            <Feather name="briefcase" size={24} color="#fff" />
            <View style={{ flex: 1 }}>
              <Text style={styles.partnerTitle}>{t("becomePartner")}</Text>
              <Text style={styles.partnerSub}>List your hotel, restaurant, or service</Text>
            </View>
            <Feather name="arrow-right" size={20} color="#fff" />
          </LinearGradient>
        </Pressable>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16 },
  title: { fontSize: 28, fontFamily: "Inter_700Bold" },
  sub: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: 2 },
  grid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 12, gap: 10, marginBottom: 8 },
  gridItem: { width: "47%" },
  catCard: { height: 140, borderRadius: 16, overflow: "hidden" },
  catImg: { width: "100%", height: "100%", resizeMode: "cover", position: "absolute" },
  catIconBadge: {
    position: "absolute",
    top: 12,
    left: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  catInfo: { position: "absolute", bottom: 0, left: 0, right: 0, padding: 12 },
  catName: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  section: { paddingHorizontal: 16, paddingTop: 20, marginBottom: 16, borderTopWidth: 1, marginTop: 8 },
  sectionTitle: { fontSize: 18, fontFamily: "Inter_700Bold", marginBottom: 12 },
  highlightRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    marginBottom: 10,
  },
  highlightImg: { width: 60, height: 60, borderRadius: 10, resizeMode: "cover" },
  highlightInfo: { flex: 1 },
  highlightTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  highlightSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  partnerCTA: { borderRadius: 16, overflow: "hidden" },
  partnerGrad: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 20,
  },
  partnerTitle: { color: "#fff", fontSize: 16, fontFamily: "Inter_700Bold" },
  partnerSub: { color: "rgba(255,255,255,0.85)", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
});
