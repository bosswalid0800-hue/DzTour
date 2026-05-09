import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { useColors } from "@/hooks/useColors";
import { useLang } from "@/context/LangContext";
import { PlaceCard } from "@/components/PlaceCard";
import { getListings } from "@/lib/api";

const FILTERS = [
  { key: "", labelKey: "allCategories" as const },
  { key: "attraction", labelKey: "attractions" as const },
  { key: "hotel", labelKey: "hotels" as const },
  { key: "restaurant", labelKey: "restaurants" as const },
  { key: "transport", labelKey: "transport" as const },
  { key: "guide", labelKey: "guides" as const },
  { key: "activity", labelKey: "activities" as const },
];

export default function SearchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useLang();
  const params = useLocalSearchParams<{ q?: string; city?: string }>();

  const [query, setQuery] = useState(params.q ?? "");
  const [activeType, setActiveType] = useState("");
  const [committed, setCommitted] = useState(params.q ?? "");

  useEffect(() => {
    if (params.q) {
      setQuery(params.q);
      setCommitted(params.q);
    }
  }, [params.q]);

  const { data: results, isLoading } = useQuery({
    queryKey: ["search", committed, activeType, params.city],
    queryFn: () =>
      getListings({
        search: committed || undefined,
        type: activeType || undefined,
        city: params.city || undefined,
        limit: 50,
      }),
    staleTime: 60 * 1000,
  });

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Search Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 12,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.title, { color: colors.foreground }]}>{t("search")}</Text>
        <View style={[styles.searchRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={18} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder={t("searchPlaces")}
            placeholderTextColor={colors.mutedForeground}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => setCommitted(query)}
            returnKeyType="search"
            autoCapitalize="none"
          />
          {query.length > 0 && (
            <Pressable
              onPress={() => {
                setQuery("");
                setCommitted("");
              }}
            >
              <Feather name="x" size={18} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>

        {/* Type Filters */}
        <FlatList
          horizontal
          data={FILTERS}
          keyExtractor={(f) => f.key}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
          renderItem={({ item }) => {
            const active = activeType === item.key;
            return (
              <Pressable
                onPress={() => setActiveType(item.key)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? colors.primary : colors.card,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: active ? "#fff" : colors.mutedForeground },
                  ]}
                >
                  {t(item.labelKey)}
                </Text>
              </Pressable>
            );
          }}
        />
      </View>

      {/* Results */}
      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={results ?? []}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: Platform.OS === "web" ? 120 : insets.bottom + 100 },
          ]}
          renderItem={({ item, index }) => (
            <PlaceCard item={item} index={index} />
          )}
          ListHeaderComponent={
            results && results.length > 0 ? (
              <Text style={[styles.resultCount, { color: colors.mutedForeground }]}>
                {results.length} {t("places")} found
              </Text>
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Feather name="search" size={40} color={colors.border} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                {t("noResults")}
              </Text>
              <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
                {t("noResultsDesc")}
              </Text>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 12 },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular" },
  filterRow: { gap: 8, paddingRight: 4 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  list: { padding: 16 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  resultCount: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 12 },
  emptyState: { alignItems: "center", paddingTop: 60, gap: 10 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", marginTop: 8 },
  emptySub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
});
