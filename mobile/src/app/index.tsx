import { router } from "expo-router";
import type { ParseKeys } from "i18next";
// Per-icon import: the package root pulls every icon (~1,700) into the bundle.
import CircleAlert from "lucide-react-native/icons/circle-alert";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../components/Button";
import { authErrorKey } from "../lib/authErrors";
import { supabase } from "../lib/supabase";
import { spacing, textStyle, useTheme } from "../theme";

export default function HomeScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ParseKeys>();

  // On success the root layout redirects. On failure the session is usually kept, so say so.
  async function signOut() {
    setError(undefined);
    setBusy(true);
    try {
      const { error: authError } = await supabase.auth.signOut();
      if (authError) throw authError;
    } catch (signOutError) {
      setError(authErrorKey(signOutError, "home.signOutError"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>{t("home.title")}</Text>
      <Text style={[styles.body, { color: theme.textMuted }]}>{t("home.empty")}</Text>
      <Button label={t("home.addProduct")} onPress={() => router.push("/add-product")} />
      {__DEV__ ? <Button label={t("home.showComponents")} variant="secondary" onPress={() => router.push("/components")} /> : null}
      <Button label={t("home.signOut")} variant="secondary" disabled={busy} onPress={() => void signOut()} />
      {error ? (
        <View accessibilityLiveRegion="polite" style={styles.row}>
          <CircleAlert size={16} strokeWidth={2} color={theme.error} accessibilityElementsHidden importantForAccessibility="no" />
          <Text style={[styles.errorText, { color: theme.error }]}>{t(error)}</Text>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: spacing.xl, paddingTop: spacing["3xl"], gap: spacing.sm },
  title: textStyle("display"),
  body: textStyle("body"),
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  errorText: { ...textStyle("body"), flex: 1 },
});
