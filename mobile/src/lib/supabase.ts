import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { AppState } from "react-native";

// Expo inlines EXPO_PUBLIC_* only when accessed with this exact dot notation.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url) throw new Error("Missing EXPO_PUBLIC_SUPABASE_URL (see mobile/.env.example)");
if (!key) throw new Error("Missing EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY (see mobile/.env.example)");

export const supabase = createClient(url, key, {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false, flowType: "pkce" },
});

// Refresh tokens only while the app is in the foreground.
AppState.addEventListener("change", (state) => {
  if (state === "active") void supabase.auth.startAutoRefresh();
  else void supabase.auth.stopAutoRefresh();
});
