import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../components/Button";
import { supabase } from "../lib/supabase";
import { spacing, textStyle, useTheme } from "../theme";

export default function HomeScreen() {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>{t("home.title")}</Text>
      <Text style={[styles.body, { color: theme.textMuted }]}>{t("home.empty")}</Text>
      <Button label={t("home.addProduct")} onPress={() => router.push("/add-product")} />
      {__DEV__ ? <Button label={t("home.showComponents")} variant="secondary" onPress={() => router.push("/components")} /> : null}
      <Button label={t("home.settings")} variant="secondary" onPress={() => router.push("/settings")} />
      <Button label={t("home.signOut")} variant="secondary" onPress={() => void supabase.auth.signOut()} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: spacing.xl, paddingTop: spacing["3xl"], gap: spacing.sm },
  title: textStyle("display"),
  body: textStyle("body"),
});
