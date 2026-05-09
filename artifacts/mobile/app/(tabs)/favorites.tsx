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
import { PlaceCard } from "@/components/PlaceCard";
import { getFavorites, addFavorite, removeFavorite } from "@/lib/api";

export default function FavoritesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useLang();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const { data: favorites, isLoading } = useQuery({
    queryKey: ["favorites"],
    queryFn: getFavorites,
    enabled: isAuthenticated,
    staleTime: 60 * 1000,
  });

  const toggleMutation = useMutation({
    mutationFn: async (id: number) => {
      const isFav = favorites?.some((f) => f.id === id);
      if (isFav) {
        await removeFavorite(id);
      } else {
        await addFavorite(id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  const favoriteIds = new Set(favorites?.map((f) => f.id) ?? []);

  if (authLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: topPad + 16 }]}>
          <Text style={[styles.title, { color: colors.foreground }]}>{t("favorites")}</Text>
        </View>
        <View style={styles.authGate}>
          <View style={[styles.authIcon, { backgroundColor: colors.secondary }]}>
            <Feather name="heart" size={36} color={colors.primary} />
          </View>
          <Text style={[styles.authTitle, { color: colors.foreground }]}>
            {t("loginRequired")}
          </Text>
          <Text style={[styles.authSub, { color: colors.mutedForeground }]}>
            {t("loginRequiredDesc")}
          </Text>
          <Pressable
            style={[styles.loginBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/login" as never)}
          >
            <Text style={[styles.loginBtnText, { color: colors.primaryForeground }]}>
              {t("login")}
            </Text>
          </Pressable>
          <Pressable
            style={[styles.registerBtn, { borderColor: colors.primary }]}
            onPress={() => router.push("/register" as never)}
          >
            <Text style={[styles.registerBtnText, { color: colors.primary }]}>
              {t("register")}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { paddingTop: topPad + 16, borderBottomColor: colors.border },
        ]}
      >
        <Text style={[styles.title, { color: colors.foreground }]}>{t("favorites")}</Text>
        {favorites && favorites.length > 0 && (
          <Text style={[styles.count, { color: colors.mutedForeground }]}>
            {favorites.length} saved
          </Text>
        )}
      </View>

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={favorites ?? []}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: Platform.OS === "web" ? 120 : insets.bottom + 100 },
          ]}
          renderItem={({ item, index }) => (
            <PlaceCard
              item={item}
              index={index}
              isFavorite={favoriteIds.has(item.id)}
              onFavoriteToggle={(id) => toggleMutation.mutate(id)}
            />
          )}
          ListEmptyComponent={
            <Animated.View entering={FadeInDown.duration(400)} style={styles.empty}>
              <Feather name="heart" size={48} color={colors.border} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                {t("noFavorites")}
              </Text>
              <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
                {t("noFavDesc")}
              </Text>
              <Pressable
                style={[styles.exploreBtn, { backgroundColor: colors.primary }]}
                onPress={() => router.push("/(tabs)/explore" as never)}
              >
                <Text style={[styles.exploreBtnText, { color: colors.primaryForeground }]}>
                  Explore Places
                </Text>
              </Pressable>
            </Animated.View>
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  title: { fontSize: 28, fontFamily: "Inter_700Bold" },
  count: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  list: { padding: 16 },
  authGate: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32, gap: 12 },
  authIcon: { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  authTitle: { fontSize: 20, fontFamily: "Inter_700Bold", textAlign: "center" },
  authSub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  loginBtn: { width: "100%", height: 50, borderRadius: 14, alignItems: "center", justifyContent: "center", marginTop: 8 },
  loginBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  registerBtn: { width: "100%", height: 50, borderRadius: 14, alignItems: "center", justifyContent: "center", borderWidth: 2 },
  registerBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginTop: 8 },
  emptySub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  exploreBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24, marginTop: 8 },
  exploreBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
