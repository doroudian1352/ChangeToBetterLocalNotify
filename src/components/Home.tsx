import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types/NavigateParam";
import { needs } from "../wellbeing/model";
import { Button, Glyph, Page, accents, colors, s } from "./Wellbeing/UI";

const spaces = [
  { title: "Videos", hint: "A fresh idea", icon: "play-circle-outline", route: "Media", accent: "blue" },
  { title: "Writing", hint: "Let it out", icon: "pencil-outline", route: "Writing", accent: "orange" },
  { title: "Reminders", hint: "Make time", icon: "bell-ring-outline", route: "NotificationScreen", accent: "violet" },
] as const;
const needColors = [colors.primary, colors.orange, colors.red];
const needIcons = ["head-lightbulb-outline", "weather-sunset", "rocket-launch-outline"];
const descriptions = ["Sort your thoughts. Find a next step.", "Pause. Breathe. Express yourself.", "One small step to get going."];
export default function Home({ navigation }: NativeStackScreenProps<RootStackParamList, "Home">) {
  return <Page companion="welcome" title="Your next good moment." subtitle="Welcome. Start small, feel your way forward." icon="white-balance-sunny" iconColor="#ea580c">
    <Text accessibilityRole="header" style={s.heading}>Your spaces</Text>
    <View style={styles.spaces}>
      {spaces.map(space => <TouchableOpacity key={space.route} accessibilityRole="button" accessibilityLabel={space.title} activeOpacity={0.85} onPress={() => navigation.navigate(space.route)} style={[styles.space, { backgroundColor: accents[space.accent].decoration, borderColor: accents[space.accent].decoration }]}>
        <View style={styles.spaceIcon}><Glyph name={space.icon} size={30} color={accents[space.accent].ink} /></View>
        <Text style={[styles.spaceTitle, { color: accents[space.accent].onDecoration }]}>{space.title}</Text><Text style={[styles.spaceHint, { color: accents[space.accent].onDecoration }]}>{space.hint}</Text>
      </TouchableOpacity>)}
    </View>
    <View style={styles.sectionTitle}><Text accessibilityRole="header" style={[s.heading, { flex: 1 }]}>What would help right now?</Text><Glyph name="star-four-points" color={colors.dark} /></View>
    {needs.map((need, index) => <TouchableOpacity key={need.code} accessibilityRole="button" accessibilityLabel={`${need.title}. ${descriptions[index]}`} activeOpacity={0.85} onPress={() => navigation.navigate("Suggestion", { need: need.code })} style={[styles.needCard, { borderLeftColor: needColors[index] }]}>
      <View style={[styles.needIcon, { backgroundColor: needColors[index] }]}><Glyph name={needIcons[index]} size={28} color="#FFFFFF" /></View>
      <View style={styles.needCopy}><Text style={styles.needTitle}>{need.title}</Text><Text style={s.muted}>{descriptions[index]}</Text></View>
      <Glyph name="chevron-right" size={24} color={needColors[index]} />
    </TouchableOpacity>)}
    <Button secondary icon="compass-outline" label="Not sure? Start with something simple" onPress={() => navigation.navigate("Suggestion", {})} />
  </Page>;
}
const styles = StyleSheet.create({
  spaces: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  space: { flex: 1, minWidth: 90, backgroundColor: "#FFFFFF", borderRadius: 22, paddingVertical: 18, paddingHorizontal: 8, alignItems: "center", gap: 8, borderWidth: 1, borderColor: "#E5E5E2", elevation: 1, shadowColor: "#565B65", shadowOpacity: 0.04, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  spaceIcon: { width: 54, height: 54, borderRadius: 18, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" },
  spaceTitle: { color: colors.navy, fontWeight: "800", fontSize: 15, textAlign: "center" },
  spaceHint: { color: "#655647", fontSize: 12, textAlign: "center" },
  sectionTitle: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 },
  needCard: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#FFFFFF", borderRadius: 22, borderWidth: 1, borderColor: "#EAC99B", borderLeftWidth: 5, padding: 16 },
  needIcon: { width: 48, height: 52, borderRadius: 16, backgroundColor: colors.pale, alignItems: "center", justifyContent: "center" },
  needCopy: { flex: 1, gap: 5 },
  needTitle: { fontSize: 17, lineHeight: 24, fontWeight: "700", color: colors.navy },
});

