import type { Session } from "@supabase/supabase-js";
import { useLocales } from "expo-localization";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import i18n from "../i18n";
import { supabase } from "../lib/supabase";
import { useAppFonts } from "../theme";

export default function RootLayout() {
  // Android does not reload JS when the system language changes, so follow it live.
  const languageCode = useLocales()[0]?.languageCode ?? "en";
  useEffect(() => {
    void i18n.changeLanguage(languageCode);
  }, [languageCode]);

  // undefined until the saved session has been read from storage.
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  // Render nothing until the fonts are ready, so text never flashes in the system font,
  // and until the session is known, so the sign-in screen never flashes for a signed-in user.
  const fontsReady = useAppFonts();
  if (!fontsReady || session === undefined) return null;

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!!session}>
          <Stack.Screen name="index" />
          <Stack.Screen name="components" />
          <Stack.Screen name="add-product" />
          <Stack.Screen name="settings" />
        </Stack.Protected>
        <Stack.Protected guard={!session}>
          <Stack.Screen name="sign-in" />
        </Stack.Protected>
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}
