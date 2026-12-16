import { StyleSheet, Text, useColorScheme } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing, typography } from "../theme";

// shortcut: fontFamily is left out until the fonts are loaded (an unknown family errors on iOS); add it with @expo-google-fonts.
const { display, body } = typography;

export default function HomeScreen() {
  const theme = colors[useColorScheme() === "dark" ? "dark" : "light"];

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>La tua dispensa</Text>
      <Text style={[styles.body, { color: theme.textMuted }]}>La dispensa è vuota.</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: spacing.xl, paddingTop: spacing["3xl"], gap: spacing.sm },
  title: { fontSize: display.fontSize, lineHeight: display.lineHeight, fontWeight: display.fontWeight },
  body: { fontSize: body.fontSize, lineHeight: body.lineHeight, fontWeight: body.fontWeight },
});
