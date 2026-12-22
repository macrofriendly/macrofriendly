import { GoogleSignin, isSuccessResponse } from "@react-native-google-signin/google-signin";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform, ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../components/Button";
import { TextField } from "../components/TextField";
import { supabase } from "../lib/supabase";
import { spacing, textStyle, useTheme } from "../theme";

const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
// iOS crashes without its own client ID and URL scheme, so it needs both.
const googleEnabled = Boolean(webClientId) && (Platform.OS !== "ios" || Boolean(iosClientId));
if (googleEnabled) GoogleSignin.configure({ webClientId, iosClientId });

export default function SignInScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [checkEmail, setCheckEmail] = useState(false);
  const [busy, setBusy] = useState(false);
  const signingUp = mode === "signUp";

  // Runs one auth request at a time. A successful sign-in needs nothing here: the root layout redirects.
  async function run(request: () => Promise<void>, fallbackError: string) {
    setBusy(true);
    setError(undefined);
    setCheckEmail(false);
    try {
      await request();
    } catch {
      setError(fallbackError);
    } finally {
      setBusy(false);
    }
  }

  async function submitEmail() {
    const credentials = { email: email.trim(), password };
    const { data, error: authError } = signingUp
      ? await supabase.auth.signUp(credentials)
      : await supabase.auth.signInWithPassword(credentials);
    if (authError) setError(authError.message);
    // Email confirmations are on, so a new account has no session yet.
    else if (!data.session) setCheckEmail(true);
  }

  async function signInWithGoogle() {
    await GoogleSignin.hasPlayServices();
    const response = await GoogleSignin.signIn();
    // Not a success means the user closed the panel.
    if (!isSuccessResponse(response)) return;
    const token = response.data.idToken;
    if (!token) throw new Error("Google returned no ID token");
    const { error: authError } = await supabase.auth.signInWithIdToken({ provider: "google", token });
    if (authError) throw authError;
  }

  function switchMode() {
    setMode(signingUp ? "signIn" : "signUp");
    setError(undefined);
    setCheckEmail(false);
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: theme.text }]}>{t(signingUp ? "auth.signUpTitle" : "auth.signInTitle")}</Text>
        <TextField
          label={t("auth.email")}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
        />
        <TextField
          label={t("auth.password")}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          autoComplete={signingUp ? "new-password" : "password"}
          error={error}
        />
        {checkEmail ? (
          <Text accessibilityLiveRegion="polite" style={[styles.body, { color: theme.text }]}>
            {t("auth.checkEmail")}
          </Text>
        ) : null}
        <Button
          label={t(signingUp ? "auth.signUp" : "auth.signIn")}
          disabled={busy}
          onPress={() => void run(submitEmail, t("auth.genericError"))}
        />
        <Button
          label={t(signingUp ? "auth.switchToSignIn" : "auth.switchToSignUp")}
          variant="secondary"
          disabled={busy}
          onPress={switchMode}
        />
        {googleEnabled ? (
          <Button
            label={t("auth.google")}
            variant="secondary"
            disabled={busy}
            onPress={() => void run(signInWithGoogle, t("auth.googleError"))}
          />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing["3xl"], paddingBottom: spacing.xl, gap: spacing.md },
  title: textStyle("display"),
  body: textStyle("body"),
});
