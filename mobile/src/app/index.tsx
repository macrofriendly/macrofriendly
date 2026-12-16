import { router } from "expo-router";
import { StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../components/Button";
import { spacing, textStyle, useTheme } from "../theme";

export default function HomeScreen() {
  const theme = useTheme();

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>La tua dispensa</Text>
      <Text style={[styles.body, { color: theme.textMuted }]}>La dispensa è vuota.</Text>
      {__DEV__ ? <Button label="Vedi componenti" variant="secondary" onPress={() => router.push("/components")} /> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: spacing.xl, paddingTop: spacing["3xl"], gap: spacing.sm },
  title: textStyle("display"),
  body: textStyle("body"),
});
