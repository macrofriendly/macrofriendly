import { useColorScheme } from "react-native";
import { colors, type ThemeColors } from "./colors";

// Colors for the device's current light/dark setting; re-renders when it changes.
export function useTheme(): ThemeColors {
  return colors[useColorScheme() === "dark" ? "dark" : "light"];
}
