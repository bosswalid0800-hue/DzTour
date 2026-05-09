import { router, useLocalSearchParams, useNavigation } from "expo-router";
import React, { useEffect } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { useColors } from "@/hooks/useColors";
import { useLang } from "@/context/LangContext";
import { PlaceCard } from "@/components/PlaceCard";
import { getListings } from "@/lib/api";

const CATEGORY_NAMES: Record<string, { en: string; fr: string; ar: string }> = {
  attraction: { en: "Attractions", fr: "Attractions", ar: "المعالم" },
  hotel: { en: "Hotels & Accommodation", fr: "Hôtels & Logement", ar: "الفنادق والإقامة" },
  restaurant: { en: "Restaurants", fr: "Restaurants", ar: "المطاعم" },
  transport: { en: "Transport Services", fr: "Services de transport", ar: "خدمات النقل" },
  guide: { en: "Tourist Guides", fr: "Guides touristiques", ar: "المرشدون السياحيون" },
  activity: { en: "Activities", fr: "Activités", ar: "الأنشطة" },
  shop: { en: "Local Shops", fr: "Boutiques locales", ar: "المتاجر المحلية" },
};

export default function CategoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { lang } = useLang();
  const navigation = useNavigation();
  const params = useLocalSearchParams<{ type: string }>();
  const type = params.type;

  const categoryInfo = CATEGORY_NAMES[type] ?? { en: type, fr: type, ar: type };
  const displayName = categoryInfo[lang] ?? categoryInfo.en;

  useEffect(() => {
    navigation.setOptions({ title: displayName });
  }, [displayName, navigation]);

  const { data: listings, isLoading } = useQuery({
    queryKey: ["listings", type],
    queryFn: () => getListings({ type, limit: 50 }),
    staleTime: 5 * 60 * 1000,
  });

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
      data={listings ?? []}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={[
        styles.list,
        { paddingBottom: Platform.OS === "web" ? 120 : insets.bottom + 24 },
      ]}
      renderItem={({ item, index }) => <PlaceCard item={item} index={index} />}
      ListHeaderComponent={
        listings && listings.length > 0 ? (
          <Text style={[styles.count, { color: colors.mutedForeground }]}>
            {listings.length} places found
          </Text>
        ) : null
      }
      ListEmptyComponent={
        <View style={styles.emptyState}>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No listings yet</Text>
          <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
            Check back soon for {displayName}
          </Text>
        </View>
      }
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { padding: 16 },
  count: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 12 },
  emptyState: { alignItems: "center", paddingTop: 60, gap: 10 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  emptySub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
});
