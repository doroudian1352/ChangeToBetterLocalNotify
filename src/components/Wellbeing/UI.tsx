import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Icon } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { navigationRef } from "../../wellbeing/navigation";

export const colors = {
  primary: "#7F152E",
  red: "#D61800",
  gold: "#EDAE01",
  onPrimary: "#FFFFFF",
  dark: "#100C08",
  // Compatibility aliases used by existing screens.
  blue: "#100C08",
  navy: "#7F152E",
  orange: "#E94F08",
  pale: "#FFF2D8",
  ink: "#514538",
  background: "#FFFAF3",
};
export const accents = {
  blue: { ink: colors.primary, surface: "#FFC5B8", decoration: colors.red, onDecoration: "#FFFFFF" },
  orange: { ink: colors.dark, surface: "#FFD09D", decoration: colors.orange, onDecoration: "#FFFFFF" },
  violet: { ink: colors.dark, surface: "#FFE08A", decoration: colors.gold, onDecoration: colors.dark },
  green: { ink: colors.dark, surface: "#FFE08A", decoration: colors.gold, onDecoration: colors.dark },
} as const;
const companions = {
  welcome: require("../../../assets/images/robin/welcome.png"),
  writing: require("../../../assets/images/robin/writing.png"),
  videos: require("../../../assets/images/robin/videos.png"),
  reminders: require("../../../assets/images/robin/reminders.png"),
};
export function Glyph({
  name,
  size = 22,
  color = colors.blue,
}: {
  name: string;
  size?: number;
  color?: string;
}) {
  return (
    <View accessible={false}>
      <Icon source={name} size={size} color={color} />
    </View>
  );
}
export function Page({
  title,
  subtitle,
  icon = "star-four-points",
  iconColor,
  accent = "green",
  companion,
  children,
}: {
  title: string;
  subtitle?: string;
  icon?: string;
  iconColor?: string;
  accent?: keyof typeof accents;
  companion?: keyof typeof companions;
  children: ReactNode;
}) {
  return (
    <SafeAreaView style={s.page} edges={["left", "right", "bottom"]}>
      <ScrollView
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={s.content}
      >
        <View style={[s.hero, { backgroundColor: accents[accent].surface }]}>
          <View pointerEvents="none" style={[s.heroCircle, { backgroundColor: accents[accent].decoration }]} />
          <View style={s.heroTop}>
            <Text style={s.eyebrow}>CHANGE TO BETTER</Text>
            <View style={[s.heroIcon, { backgroundColor: accents[accent].decoration }]}>
              <Glyph name={icon} size={26} color={iconColor ?? accents[accent].onDecoration} />
            </View>
          </View>
          {companion && (
            <Image source={companions[companion]} resizeMode="contain" style={s.companion} accessible={false} />
          )}
          <Text accessibilityRole="header" style={s.title}>
            {title}
          </Text>
          {!!subtitle && <Text style={s.subtitle}>{subtitle}</Text>}
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
export function Button({
  label,
  onPress,
  secondary,
  disabled,
  icon = "arrow-right",
  backgroundColor,
  foregroundColor,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
  icon?: string;
  backgroundColor?: string;
  foregroundColor?: string;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      activeOpacity={0.8}
      style={[
        s.button,
        secondary && s.secondary,
        backgroundColor && { backgroundColor },
        disabled && { opacity: 0.45 },
      ]}
    >
      <Glyph
        name={icon}
        size={20}
        color={foregroundColor ?? (secondary ? colors.dark : colors.onPrimary)}
      />
      <Text style={[s.buttonText, { color: foregroundColor ?? (secondary ? colors.dark : colors.onPrimary) }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}
export function Card({
  children,
  accent = "gray",
}: {
  children: ReactNode;
  accent?: "blue" | "orange" | "gray";
}) {
  return (
    <View
      style={[
        s.card,
        { borderTopColor: accent === "orange" ? colors.orange : accent === "blue" ? colors.primary : colors.gold },
      ]}
    >
      {children}
    </View>
  );
}
export function ErrorNotice({
  error,
  retry,
}: {
  error: string | null;
  retry?: () => void;
}) {
  if (!error) return null;
  return (
    <View accessibilityLiveRegion="polite" style={s.errorBox}>
      <Text style={s.error}>{error}</Text>
      {error.toLowerCase().includes("sign in") && (
        <Button
          icon="login"
          label="Sign in"
          onPress={() => navigationRef.navigate("Login")}
        />
      )}
      {!!retry && (
        <Button secondary icon="refresh" label="Try again" onPress={retry} />
      )}
    </View>
  );
}
export function Loading() {
  return (
    <ActivityIndicator
      accessibilityLabel="Loading"
      color={colors.blue}
      style={{ padding: 20 }}
    />
  );
}
export const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: {
    padding: 18,
    paddingBottom: 40,
    width: "100%",
    maxWidth: 680,
    alignSelf: "center",
    gap: 20,
  },
  hero: {
    backgroundColor: colors.blue,
    borderRadius: 26,
    padding: 24,
    overflow: "hidden",
    gap: 12,
  },
  companion: { width: "100%", height: 170, alignSelf: "center" },
  heroCircle: {
    position: "absolute",
    right: -52,
    top: -72,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: colors.gold,
    opacity: 0.3,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  eyebrow: {
    color: "#655647",
    fontSize: 11,
    letterSpacing: 2,
    fontWeight: "700",
    flexShrink: 1,
  },
  heroIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#FFFFFFB8",
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 30, lineHeight: 38, fontWeight: "700", letterSpacing: -0.6, color: colors.navy },
  subtitle: { fontSize: 16, lineHeight: 24, color: colors.ink },
  card: {
    padding: 18,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    borderWidth: 1,
    borderTopWidth: 4,
    borderColor: "#EAC99B",
    gap: 12,
    shadowColor: "#565B65",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 1,
  },
  heading: { fontSize: 20, fontWeight: "700", color: colors.navy },
  text: { fontSize: 16, lineHeight: 24, color: colors.ink },
  muted: { fontSize: 14, lineHeight: 21, color: "#655647" },
  button: {
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: "center",
    flexDirection: "row",
    gap: 9,
    padding: 13,
    alignItems: "center",
    marginVertical: 3,
    maxWidth: "100%",
  },
  secondary: {
    backgroundColor: colors.gold,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  buttonText: {
    color: colors.dark,
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
    flexShrink: 1,
  },
  input: {
    borderWidth: 1,
    borderColor: "#D6CCBC",
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    color: colors.navy,
    padding: 16,
    fontSize: 17,
    minHeight: 54,
  },
  errorBox: {
    backgroundColor: "#FFF3E8",
    padding: 14,
    borderRadius: 16,
    gap: 8,
  },
  error: { color: "#942E12", fontSize: 15, lineHeight: 22 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
