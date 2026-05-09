import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";
import { useLang, type Lang } from "@/context/LangContext";
import { useAuth } from "@/context/AuthContext";

const LANGS: { code: Lang; label: string; native: string }[] = [
  { code: "en", label: "English", native: "English" },
  { code: "fr", label: "French", native: "Français" },
  { code: "ar", label: "Arabic", native: "العربية" },
];

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, lang, setLang } = useLang();
  const { user, isAuthenticated, logout } = useAuth();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const handleLogout = async () => {
    await logout();
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 120 : insets.bottom + 100 }}
    >
      <View style={[styles.header, { paddingTop: topPad + 16 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>{t("profile")}</Text>
      </View>

      {isAuthenticated && user ? (
        <Animated.View entering={FadeInDown.duration(400)}>
          {/* User Card */}
          <View style={[styles.userCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarText}>
                {user.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={[styles.userName, { color: colors.foreground }]}>{user.name}</Text>
              <Text style={[styles.userEmail, { color: colors.mutedForeground }]}>{user.email}</Text>
              <View style={[styles.roleBadge, { backgroundColor: colors.secondary }]}>
                <Text style={[styles.roleText, { color: colors.primary }]}>{user.role}</Text>
              </View>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <MenuItem
              icon="calendar"
              label={t("myBookings")}
              colors={colors}
              onPress={() => router.push("/bookings" as never)}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <MenuItem
              icon="heart"
              label={t("favorites")}
              colors={colors}
              onPress={() => router.push("/(tabs)/favorites" as never)}
            />
          </View>
        </Animated.View>
      ) : (
        <Animated.View entering={FadeInDown.duration(400)} style={styles.authSection}>
          <View style={[styles.authCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.authIcon, { backgroundColor: colors.secondary }]}>
              <Feather name="user" size={32} color={colors.primary} />
            </View>
            <Text style={[styles.authTitle, { color: colors.foreground }]}>
              Welcome to DzTour
            </Text>
            <Text style={[styles.authSub, { color: colors.mutedForeground }]}>
              Sign in to access bookings, favorites and more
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
        </Animated.View>
      )}

      {/* Language Selector */}
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>{t("language")}</Text>
        <View style={styles.langRow}>
          {LANGS.map((l) => (
            <Pressable
              key={l.code}
              style={[
                styles.langBtn,
                {
                  backgroundColor: lang === l.code ? colors.primary : colors.muted,
                  borderColor: lang === l.code ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setLang(l.code)}
            >
              <Text
                style={[
                  styles.langBtnText,
                  { color: lang === l.code ? "#fff" : colors.mutedForeground },
                ]}
              >
                {l.native}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* App Settings */}
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>{t("settings")}</Text>
        <View style={styles.settingRow}>
          <View style={styles.settingLeft}>
            <Feather name="moon" size={18} color={colors.mutedForeground} />
            <Text style={[styles.settingLabel, { color: colors.foreground }]}>{t("darkMode")}</Text>
          </View>
          <Switch
            value={isDark}
            trackColor={{ false: colors.border, true: colors.primary + "80" }}
            thumbColor={isDark ? colors.primary : colors.muted}
            disabled
          />
        </View>
      </View>

      {/* More Links */}
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <MenuItem icon="info" label={t("aboutApp")} colors={colors} onPress={() => {}} />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <MenuItem icon="mail" label={t("contactUs")} colors={colors} onPress={() => {}} />
      </View>

      {isAuthenticated && (
        <Pressable
          style={[styles.logoutBtn, { backgroundColor: "#fee2e2", borderColor: "#fecaca" }]}
          onPress={handleLogout}
        >
          <Feather name="log-out" size={18} color="#ef4444" />
          <Text style={[styles.logoutText, { color: "#ef4444" }]}>{t("logout")}</Text>
        </Pressable>
      )}

      <Text style={[styles.version, { color: colors.mutedForeground }]}>DzTour v1.0.0</Text>
    </ScrollView>
  );
}

function MenuItem({
  icon,
  label,
  colors,
  onPress,
}: {
  icon: string;
  label: string;
  colors: ReturnType<typeof useColors>;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.menuItem} onPress={onPress}>
      <View style={[styles.menuIconWrap, { backgroundColor: colors.muted }]}>
        <Feather name={icon as never} size={18} color={colors.foreground} />
      </View>
      <Text style={[styles.menuLabel, { color: colors.foreground }]}>{label}</Text>
      <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16 },
  title: { fontSize: 28, fontFamily: "Inter_700Bold" },
  userCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#fff", fontSize: 22, fontFamily: "Inter_700Bold" },
  userInfo: { flex: 1 },
  userName: { fontSize: 17, fontFamily: "Inter_700Bold" },
  userEmail: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  roleBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    marginTop: 6,
  },
  roleText: { fontSize: 11, fontFamily: "Inter_700Bold", textTransform: "uppercase" },
  authSection: { paddingHorizontal: 16, marginBottom: 12 },
  authCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 10,
  },
  authIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  authTitle: { fontSize: 20, fontFamily: "Inter_700Bold", textAlign: "center" },
  authSub: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  loginBtn: {
    width: "100%",
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  loginBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  registerBtn: {
    width: "100%",
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  registerBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  section: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    padding: 16,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 12,
  },
  langRow: { flexDirection: "row", gap: 10 },
  langBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  langBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  settingRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  settingLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  settingLabel: { fontSize: 15, fontFamily: "Inter_500Medium" },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 4,
  },
  menuIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium" },
  divider: { height: 1, marginVertical: 10 },
  logoutBtn: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 50,
  },
  logoutText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  version: { textAlign: "center", fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 16 },
});
