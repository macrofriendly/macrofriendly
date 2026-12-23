import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../components/Button";
import { deleteAccount } from "../lib/account";
import { spacing, textStyle, useTheme } from "../theme";

export default function SettingsScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);

  // No navigation on success: signing out flips the root guard, which shows sign-in.
  async function remove() {
    setBusy(true);
    try {
      await deleteAccount();
    } catch {
      Alert.alert(t("settings.errorTitle"), t("settings.errorMessage"));
    } finally {
      setBusy(false);
    }
  }

  function confirmDelete() {
    Alert.alert(t("settings.deleteTitle"), t("settings.deleteMessage"), [
      { text: t("settings.cancel"), style: "cancel" },
      { text: t("settings.delete"), style: "destructive", onPress: () => void remove() },
    ]);
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Button
          label={t("settings.back")}
          variant="secondary"
          disabled={busy}
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        />
        <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
          {t("settings.title")}
        </Text>
        <Button label={t("settings.deleteAccount")} variant="secondary" disabled={busy} onPress={confirmDelete} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.xl, gap: spacing.md },
  title: textStyle("display"),
});
