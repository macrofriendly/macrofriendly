import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useAppFonts } from "../theme";

export default function RootLayout() {
  // Render nothing until the fonts are ready, so text never flashes in the system font.
  if (!useAppFonts()) return null;

  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="auto" />
    </>
  );
}
