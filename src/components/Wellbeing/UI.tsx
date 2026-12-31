import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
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
  compactHeader = false,
  children,
}: {
  title: string;
  subtitle?: string;
  icon?: string;
  iconColor?: string;
  accent?: keyof typeof accents;
  companion?: keyof typeof companions;
  compactHeader?: boolean;
  children: ReactNode;
}) {
  const { fontScale, width } = useWindowDimensions();
  // Reserve the same extra line on every screen when the text column is narrow.
  const scale = Math.max(1, fontScale);
  const heroHeight = Math.ceil(44 + 117 * scale + (width / scale < 360 ? 26 * scale : 0));
  return (
    <SafeAreaView style={s.page} edges={["left", "right", "bottom"]}>
      <ScrollView
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={s.content}
      >
        <View style={s.heroShadow}>
          <View style={[s.hero, {
            minHeight: compactHeader ? 0 : heroHeight,
            paddingVertical: compactHeader ? 8 : 22,
            backgroundColor: accents[accent].surface,
            experimental_backgroundImage: `linear-gradient(165deg, ${accents[accent].surface} 0%, #FFFFFF 100%)`,
          }]}>
            <View style={s.heroCopy}>
              {!compactHeader && <View style={s.heroTop}>
                <Glyph name={icon} size={19} color={iconColor ?? accents[accent].ink} />
                <Text style={s.eyebrow}>CHANGE TO BETTER</Text>
              </View>}
              <Text accessibilityRole="header" style={s.title}>{title}</Text>
              {!compactHeader && !!subtitle && <Text style={s.subtitle}>{subtitle}</Text>}
            </View>
            {!compactHeader && companion && (
              <Image source={companions[companion]} resizeMode="contain" style={s.companion} accessible={false} />
            )}
          </View>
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
        color={foregroundColor ?? (secondary && !backgroundColor ? colors.dark : colors.onPrimary)}
      />
      <Text style={[s.buttonText, { color: foregroundColor ?? (secondary && !backgroundColor ? colors.dark : colors.onPrimary) }]}>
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
  heroShadow: {
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    shadowColor: "#494949",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 9,
    elevation: 4,
  },
  hero: {
    borderRadius: 22,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingLeft: 16,
    paddingRight: 8,
    gap: 4,
  },
  heroCopy: { flex: 1, gap: 4 },
  companion: { width: "34%", maxWidth: 150, aspectRatio: 1.5 },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  eyebrow: {
    color: "#655647",
    fontSize: 10,
    letterSpacing: 1,
    fontWeight: "700",
    flexShrink: 1,
  },
  title: { fontSize: 22, lineHeight: 26, fontWeight: "700", letterSpacing: -0.4, color: colors.navy },
  subtitle: { fontSize: 14, lineHeight: 19, color: colors.ink },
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
    backgroundColor: colors.orange,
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
