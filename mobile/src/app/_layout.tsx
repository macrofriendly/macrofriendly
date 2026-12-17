import { useLocales } from "expo-localization";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import i18n from "../i18n";
import { useAppFonts } from "../theme";

export default function RootLayout() {
  // Android does not reload JS when the system language changes, so follow it live.
  const languageCode = useLocales()[0]?.languageCode ?? "en";
  useEffect(() => {
    void i18n.changeLanguage(languageCode);
  }, [languageCode]);

  // Render nothing until the fonts are ready, so text never flashes in the system font.
  if (!useAppFonts()) return null;

  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="auto" />
    </>
  );
}
