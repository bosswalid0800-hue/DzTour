import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { ApiListing, getListingImage } from "@/lib/api";
import { useColors } from "@/hooks/useColors";

const CATEGORY_COLORS: Record<string, string> = {
  attraction: "#f59e0b",
  hotel: "#3b82f6",
  restaurant: "#f43f5e",
  transport: "#10b981",
  guide: "#8b5cf6",
  activity: "#f97316",
  shop: "#06b6d4",
};

const CATEGORY_ICONS: Record<string, string> = {
  attraction: "map-pin",
  hotel: "home",
  restaurant: "coffee",
  transport: "truck",
  guide: "user",
  activity: "compass",
  shop: "shopping-bag",
};

interface PlaceCardProps {
  item: ApiListing;
  isFavorite?: boolean;
  onFavoriteToggle?: (id: number) => void;
  compact?: boolean;
  index?: number;
}

export function PlaceCard({
  item,
  isFavorite = false,
  onFavoriteToggle,
  compact = false,
  index = 0,
}: PlaceCardProps) {
  const colors = useColors();
  const [imgError, setImgError] = useState(false);
  const catColor = CATEGORY_COLORS[item.type] || "#f59e0b";
  const catIcon = CATEGORY_ICONS[item.type] || "map-pin";
  const imageUri = imgError
    ? `https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80`
    : getListingImage(item);

  return (
    <Animated.View entering={FadeIn.delay(index * 60).duration(400)}>
      <Pressable
        testID={`place-card-${item.id}`}
        onPress={() => router.push(`/place/${item.id}` as never)}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            width: compact ? 200 : "100%",
          },
        ]}
      >
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: imageUri }}
            style={styles.image}
            onError={() => setImgError(true)}
          />
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.65)"]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.categoryBadge}>
            <Feather name={catIcon as never} size={11} color="#fff" />
            <Text style={styles.categoryText}>
              {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
            </Text>
          </View>
          {item.rating && (
            <View style={styles.ratingBadge}>
              <Feather name="star" size={11} color="#f59e0b" />
              <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
            </View>
          )}
          {onFavoriteToggle && (
            <Pressable
              onPress={() => onFavoriteToggle(item.id)}
              style={[
                styles.favoriteBtn,
                { backgroundColor: isFavorite ? "#f59e0b" : "rgba(0,0,0,0.4)" },
              ]}
            >
              <Feather
                name={isFavorite ? "heart" : "heart"}
                size={14}
                color="#fff"
              />
            </Pressable>
          )}
        </View>
        <View style={[styles.info, { backgroundColor: colors.card }]}>
          <Text
            style={[styles.name, { color: colors.foreground }]}
            numberOfLines={1}
          >
            {item.name}
          </Text>
          <View style={styles.meta}>
            <View style={styles.location}>
              <Feather name="map-pin" size={11} color={colors.mutedForeground} />
              <Text
                style={[styles.city, { color: colors.mutedForeground }]}
                numberOfLines={1}
              >
                {item.city}
              </Text>
            </View>
            {item.price && (
              <Text style={[styles.price, { color: catColor }]}>
                {item.price} DA
              </Text>
            )}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  imageContainer: {
    height: 180,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  categoryBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  categoryText: {
    color: "#fff",
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  ratingBadge: {
    position: "absolute",
    bottom: 10,
    left: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(0,0,0,0.55)",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 20,
  },
  ratingText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  favoriteBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    padding: 12,
  },
  name: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 6,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  location: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flex: 1,
  },
  city: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  price: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
});
